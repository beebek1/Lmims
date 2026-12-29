import { useEffect, useState } from 'react';

import AddMemberModal from '../components/AddMemberModal';
import UpdateMemberModal from '../components/UpdateMemberModal';
import AgeGroupChart from '../components/AgeGroupChart';
import GabisaChart from '../components/GabisaChart';
import RecentActivity from '../components/RecentActivity';

import { getRegistrationOptionsApi, getDashboardDetailsApi } from '../dashboard.api';
import type { DashboardStats, MemberSummary, RegistrationOptions } from '../dashboard.types';

import { useRegisterUser } from '../hooks/useRegisterUser';
import { useUpdateUser } from '../hooks/useUpdateUser';
import { toFormValues } from '../dashboard.mapper';

function Dashboard() {
const [stats, setStats] = useState<DashboardStats>({
  totalMembers: 0,
  totalFamilies: 0,
  totalVillages: 0,
  membersUnder10: 0,
  membersAbove65: 0,
  gabisaStats: [],
  ageGroupStats: {
    under10: 0,
    "10to18": 0,
    "19to30": 0,
    "31to65": 0,
    above65: 0,
  },
})
const [isSaving, setIsSaving] = useState(false);



  const {
    isAddModalOpen,
    openAddForm,
    closeAddForm,
    saveMember,
  } = useRegisterUser();

  const {
    isUpdateModalOpen,
    openSearch,
    closeSearch,
    searchMembers,
    selectMember,
    isSearching,
    members,
    editingMember,
    closeUpdateForm,
    updateMember,
  } = useUpdateUser();

  const [registrationOptions, setRegistrationOptions] =
    useState<RegistrationOptions>({
      villages: [],
      families: [],
    });


  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await getDashboardDetailsApi(); // Calls your imported API
        setStats(response.data.data);      // Save result to state
      } catch (error) {
        console.error('Error fetching dashboard details:', error);
      }
    };

    fetchDashboard(); // Actually execute the function
  }, []);

  useEffect(() => {

    if (!isAddModalOpen && !isUpdateModalOpen) return;

    const fetchOptions = async () => {
      try {
        const response = await getRegistrationOptionsApi();
        setRegistrationOptions(response.data.data);
      } catch (error) {
        console.error('Failed to fetch registration options:', error);
      }
    };

    fetchOptions();
  }, [isAddModalOpen, isUpdateModalOpen]);

  const handleSelectMember = async (member: MemberSummary) => {
    const success = await selectMember(member);

    if (success) {
      openAddForm();
    }
  };
  const closeMemberForm = () => {
    closeAddForm();
    closeUpdateForm();
  };

  

  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">

      {/* Greeting and actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Hi, Tsering!
          </h1>
          <p className="mt-1 text-sm text-muted">
            Welcome back to the Lonyamship Dashboard
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex">
          <button
            type="button"
            className="cursor-pointer rounded-full border border-primary px-4 py-2.5 text-sm font-semibold text-primary hover:bg-soft"
            onClick={openSearch}
          >
            Update Member
          </button>

          <button
            type="button"
            className="cursor-pointer rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
            onClick={openAddForm}
          >
            + Add Member
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="grid grid-cols-3 gap-3 rounded-2xl bg-primary p-5 text-on-primary lg:col-span-3">
          <div>
            <p className="text-sm">Total Members</p>
            <p className="mt-1 text-3xl font-bold">{stats.totalMembers}</p>
          </div>

          <div>
            <p className="text-sm">Total Families</p>
            <p className="mt-1 text-3xl font-bold">{stats.totalFamilies}</p>
          </div>

          <div>
            <p className="text-sm">Total Villages</p>
            <p className="mt-1 text-3xl font-bold">{stats.totalVillages}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface p-5 lg:col-span-2">
          <div>
            <p className="text-sm text-muted">Members Under 10</p>
            <p className="mt-1 text-3xl font-bold text-primary">
              {stats.membersUnder10}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">Members Above 65</p>
            <p className="mt-1 text-3xl font-bold text-primary">
              {stats.membersAbove65}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-2">
        <GabisaChart gabisa={stats.gabisaStats} totalMembers={stats.totalMembers}/>
        <AgeGroupChart ageGroupStats={stats.ageGroupStats}/>
      </div>

      <RecentActivity />

      {/* Add Member */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        isEditing={Boolean(editingMember)}
        initialValues={editingMember ? toFormValues(editingMember) : null}
        onClose={closeMemberForm}
        villages={registrationOptions.villages}
        families={registrationOptions.families}
        onSave={async (values) => {
          setIsSaving(true);

          try {
            const { villages, families } = registrationOptions;

            if (editingMember) {
              const success = await updateMember(
                editingMember.memberId,
                values,
                villages,
                families,
              );

              if (success) closeMemberForm();
              return;
            }

            await saveMember(values, villages, families);
          } catch (error) {
            console.error("Failed to save member:", error);
          } finally {
            setIsSaving(false);
          }
        }}
        isSaving={isSaving}
      />

      {/* Search Member to Update */}
      <UpdateMemberModal
        isOpen={isUpdateModalOpen}
        onSearch={searchMembers}
        isSearching= {isSearching}
        onClose={closeSearch}
        onOpenMember={handleSelectMember}
        members={members}
      />
    </main>
  );
}

export default Dashboard;