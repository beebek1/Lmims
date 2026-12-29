import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, LessThan, MoreThan, Repository } from 'typeorm';

import { Village } from '../users/entity/village.entity.js';
import { Gabisa } from '../users/entity/gabisa.entity.js';
import { Family } from '../users/entity/family.entity.js';
import { Role } from '../users/entity/role.entity.js';
import { User } from './entity/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(Gabisa)
    private gabisaRepository: Repository<Gabisa>,

    @InjectRepository(Village)
    private villageRepository: Repository<Village>,

    @InjectRepository(Family)
    private familyRepository: Repository<Family>,

    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async registerUser(createUserDto: CreateUserDto) {
    console.time('Registration');
    return this.userRepository.manager.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const villageRepo = manager.getRepository(Village);
      const gabisaRepo = manager.getRepository(Gabisa);
      const familyRepo = manager.getRepository(Family);
      const roleRepo = manager.getRepository(Role);

      const { villageName, gabisaId, familyId, familyName, ...userData } =
        createUserDto;

      //Check existing email
      const existingUser = await userRepo.findOneBy({
        email: userData.email,
      });

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }

      //Find existing Gabisa
      const gabisa = await gabisaRepo.findOne({
        where: { id: gabisaId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!gabisa) {
        throw new NotFoundException('Gabisa not found');
      }

      //Find or create Village under selected Gabisa
      let village = await villageRepo.findOne({
        where: {
          name: villageName,
          gabisa: { id: gabisaId },
        },
      });

      if (!village) {
        village = await villageRepo.save(
          villageRepo.create({
            name: villageName,
            gabisa,
          }),
        );
      }

      //Find default Member role
      const role = await roleRepo.findOneBy({
        name: 'member',
      });

      if (!role) {
        throw new NotFoundException('Member role not found');
      }

      //assign new memeberID
      gabisa.lastMemberNumber++;
      const memberId = `G${gabisa.id}-${String(gabisa.lastMemberNumber).padStart(3, '0')}`;
      await gabisaRepo.save(gabisa);

      //Create User
      const newUser = userRepo.create({
        ...userData,
        memberId,
        village,
        role,
      });

      const savedUser = await userRepo.save(newUser);

      //Find existing Family or create a new one
      let family: Family;

      if (familyId) {
        const existingFamily = await familyRepo.findOneBy({
          id: familyId,
        });

        if (!existingFamily) {
          throw new NotFoundException('Family not found');
        }

        family = existingFamily;
      } else {
        if (!familyName) {
          throw new BadRequestException(
            'Family name is required when creating a new family',
          );
        }

        family = await familyRepo.save(
          familyRepo.create({
            name: familyName,
            familyHead: savedUser,
          }),
        );
      }

      //Assign Family to User
      savedUser.family = family;
      await userRepo.save(savedUser);

      console.timeEnd('Registration');
    });
  }

  async getRegistrationOptions() {
    const [villages, families] = await Promise.all([
      this.villageRepository.find({
        select: {
          id: true,
          name: true,
          gabisa: { id: true, name: true },
        },
        relations: { gabisa: true },
      }),

      this.familyRepository.find({
        select: {
          id: true,
          name: true,
          familyHead: {
            fullName: true,
          },
        },
        relations: { familyHead: true },
      }),
    ]);

    return {
      villages: villages.map((village) => ({
        id: village.id,
        name: village.name,
        gabisaId: village.gabisa.id,
        gabisaName: village.gabisa.name,
      })),
      families: families.map((family) => ({
        id: family.id,
        name: family.name,
        familyHead: family.familyHead
          ? {
              memberId: family.familyHead.memberId,
              fullName: family.familyHead.fullName,
            }
          : null,
      })),
    };
  }

  async findUsers(search: string) {
    return await this.userRepository.find({
      where: [
        { fullName: ILike(`${search}%`) },
        { memberId: ILike(`${search}%`) },
      ],
      relations: {
        village: {
          gabisa: true,
        },
        family: true,
      },
      select: {
        fullName: true,
        memberId: true,
        photoUrl: true,
        village: { name: true, gabisa: { name: true } },
      },
      take: 4,
    });
  }

  async updateUser(memberId: string, updateUserDto: UpdateUserDto) {
    const existingUser = await this.userRepository.findOneBy({ memberId });
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    Object.assign(existingUser, updateUserDto);

    return this.userRepository.save(existingUser);
  }

  async getUser(memberId: string) {
    return await this.userRepository.findOne({
      where: { memberId },
      relations: { village: { gabisa: true }, role: false, family: true },
    });
  }

  async getDashboardStats() {
    const today = new Date();

    const tenYearsAgo = new Date(
      today.getFullYear() - 10,
      today.getMonth(),
      today.getDate(),
    );

    const sixtyFiveYearsAgo = new Date(
      today.getFullYear() - 65,
      today.getMonth(),
      today.getDate(),
    );

    const [
      totalMembers,
      totalFamilies,
      totalVillages,
      membersUnder10,
      membersAbove65,
      gabisaStats,
      ageGroupStats,
    ] = await Promise.all([
      this.userRepository.count(),

      this.familyRepository.count(),

      this.villageRepository.count(),

      this.userRepository.countBy({
        dob: MoreThan(tenYearsAgo),
      }),

      this.userRepository.countBy({
        dob: LessThan(sixtyFiveYearsAgo),
      }),

      this.gabisaRepository
        .createQueryBuilder('gabisa')
        .leftJoin('gabisa.villages', 'village')
        .leftJoin('village.users', 'user')
        .select('gabisa.id', 'id')
        .addSelect('gabisa.name', 'name')
        .addSelect('COUNT(user.memberId)', 'memberCount')
        .groupBy('gabisa.id')
        .addGroupBy('gabisa.name')
        .getRawMany(),

      this.userRepository
        .createQueryBuilder('user')
        .select(`COUNT(*) FILTER (WHERE user.dob > :tenYearsAgo)`, 'under10')
        .addSelect(
          `COUNT(*) FILTER (WHERE user.dob <= :tenYearsAgo AND user.dob > :eighteenYearsAgo)`,
          '10to18',
        )
        .addSelect(
          `COUNT(*) FILTER (WHERE user.dob <= :eighteenYearsAgo AND user.dob > :thirtyYearsAgo)`,
          '19to30',
        )
        .addSelect(
          `COUNT(*) FILTER (WHERE user.dob <= :thirtyYearsAgo AND user.dob >= :sixtyFiveYearsAgo)`,
          '31to65',
        )
        .addSelect(
          `COUNT(*) FILTER (WHERE user.dob < :sixtyFiveYearsAgo)`,
          'above65',
        )
        .setParameters({
          tenYearsAgo,
          eighteenYearsAgo: new Date(
            today.getFullYear() - 18,
            today.getMonth(),
            today.getDate(),
          ),
          thirtyYearsAgo: new Date(
            today.getFullYear() - 30,
            today.getMonth(),
            today.getDate(),
          ),
          sixtyFiveYearsAgo,
        })
        .getRawOne(),
    ]);

    return {
      totalMembers,
      totalFamilies,
      totalVillages,
      membersUnder10,
      membersAbove65,
      gabisaStats,
      ageGroupStats,
    };
  }
  async updateRole(memberId: string, roleId: number) {
    const existingUser = await this.userRepository.findOne({
      where: { memberId },
      relations: {
        role: true,
      },
    });
    if (!existingUser) throw new NotFoundException('User not found');
    if (existingUser.role.id === roleId)
      throw new NotFoundException(
        `${existingUser.fullName} already has the ${existingUser.role.name} role`,
      );

    const newRole = await this.roleRepository.findOneBy({ id: roleId });
    if (!newRole) throw new NotFoundException('Role not found');

    const previousRole = existingUser.role.name;
    existingUser.role = newRole;

    await this.userRepository.save(existingUser);

    return {
      message: `${existingUser.fullName} updated from ${previousRole} to ${newRole.name}`,
    };
  }
}
