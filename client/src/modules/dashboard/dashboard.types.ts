import type { US_STATES } from "./components/data";

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type USState = (typeof US_STATES)[number];

export interface NamedEntity {
  id: number;
  name: string;
}

export type Gabisa = NamedEntity;
export type Family = NamedEntity;

export interface Village extends NamedEntity {
  gabisaId: Gabisa["id"];
}

export interface Member {
  memberId: string;
  photoUrl: string | null;
  fullName: string;
  dob: string;
  email: string;
  phoneNumber: string;
  usState: USState;
  usStreetAddress: string;
  apartment: string | null;
  city: string;
  zip: string;
  village: (NamedEntity & { gabisa: Gabisa }) | null;
  villageId: number | null;
  family: Family | null;
  familyId: number | null;
  roleId: number;
  createdAt: string;
  updatedAt: string;
}

/* ───────────── API shapes ───────────── */

/** One row from GET /user/find-users */
export type MemberSummary = Pick<
  Member,
  "memberId" | "fullName" | "photoUrl" | "village" | "family"
>;

/** Body of POST /user/register */
export type CreateMemberDto = Pick<
  Member,
  | "fullName"
  | "dob"
  | "email"
  | "phoneNumber"
  | "usState"
  | "usStreetAddress"
  | "city"
  | "zip"
> & {
  profilePicture?: string;
  apartment?: string;
  villageName: string;
  gabisaId?: Gabisa["id"];
  familyId?: Family["id"];
  familyName?: string;
};

/** Village data from GET /user/registration-options */
export interface RegistrationVillage {
  id: number;
  name: string;
  gabisaId: number;
  gabisaName: string;
}

/** Family data from GET /user/registration-options */
export interface RegistrationFamily {
  id: number;
  name: string;
  familyHead: {
    memberId: string;
    fullName: string;
  } | null;
}

/** Response from GET /user/registration-options */
export interface RegistrationOptions {
  villages: RegistrationVillage[];
  families: RegistrationFamily[];
}

/* ───────────── Dashboard statistics ───────────── */

export interface GabisaStats extends Gabisa {
  memberCount: number;
}

export interface AgeGroupStats {
  under10: number;
  "10to18": number;
  "19to30": number;
  "31to65": number;
  above65: number;
}

export interface DashboardStats {
  totalMembers: number;
  totalFamilies: number;
  totalVillages: number;
  membersUnder10: number;
  membersAbove65: number;
  gabisaStats: GabisaStats[];
  ageGroupStats: AgeGroupStats;
}

/* ───────────── Form state ───────────── */

export type MemberFormValues = Pick<
  Member,
  | "dob"
  | "email"
  | "phoneNumber"
  | "usStreetAddress"
  | "city"
  | "zip"
  | "photoUrl"
> & {
  memberId?: Member["memberId"];
  firstName: string;
  middleName: string;
  lastName: string;
  apartment: string;
  usState: USState | "";
  gabisaName: string;
  villageName: string;
  familyName: string;
  photo: File | null;
};

/** Form fields that a plain text input can edit */
export type TextFieldName = Exclude<
  keyof MemberFormValues,
  "photo" | "photoUrl" | "memberId" | "usState"
>;

/* ───────────── Component props ───────────── */

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface AddMemberModalProps extends ModalProps, RegistrationOptions {
  onSave: (values: MemberFormValues) => void;
  isEditing?: boolean;
  isSaving: boolean;
  initialValues?: MemberFormValues | null;
}

export interface UpdateMemberModalProps extends ModalProps {
  onOpenMember: (member: MemberSummary) => void;
  onSearch: (search: string) => void;
  members: MemberSummary[];
  isSearching: boolean;
}

export interface AvatarProps {
  member: MemberSummary;
}
