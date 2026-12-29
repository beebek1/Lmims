import { useCallback, useRef, useState } from "react";
import { findUsersApi, getUserApi, updateUserApi } from "../dashboard.api";
import type {
  Member,
  MemberFormValues,
  RegistrationOptions,
  MemberSummary,
} from "../dashboard.types";
import { toCreateMemberDto } from "../dashboard.mapper";
import { toast } from "sonner";

export function useUpdateUser() {
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchRequest = useRef(0);

  const openSearch = () => setIsUpdateModalOpen(true);

  const closeSearch = () => {
    setIsUpdateModalOpen(false);
    setMembers([]);
  };

  const searchMembers = useCallback(async (search: string) => {
    if (!search.trim()) {
      searchRequest.current++;
      setMembers([]);
      setIsSearching(false);
      return;
    }

    const requestId = ++searchRequest.current;

    try {
      setIsSearching(true);

      const response = await findUsersApi(search);

      if (requestId === searchRequest.current) {
        setMembers(response.data.data);
      }
    } catch (error) {
      if (requestId === searchRequest.current) {
        console.error("Failed to search members:", error);
        setMembers([]);
      }
    } finally {
      if (requestId === searchRequest.current) {
        setIsSearching(false);
      }
    }
  }, []);

  const selectMember = async (member: MemberSummary) => {
    try {
      const response = await getUserApi(member.memberId);

      setEditingMember(response.data.data);
      setIsUpdateModalOpen(false);
      return true;
    } catch (error) {
      console.error("Failed to fetch member details:", error);
      return false;
    }
  };

  const updateMember = async (
    memberId: string,
    values: MemberFormValues,
    villages: RegistrationOptions["villages"],
    families: RegistrationOptions["families"],
  ) => {
    try {
      await updateUserApi(
        memberId,
        toCreateMemberDto(values, villages, families),
      );
      toast.success("Member updated successfully");
      return true;
    } catch (error) {
      console.error("Failed to update member:", error);
      toast.error("Failed to update member");
      return false;
    }
  };

  const closeUpdateForm = () => setEditingMember(null);

  return {
    isUpdateModalOpen,
    editingMember,
    members,
    isSearching,
    openSearch,
    closeSearch,
    selectMember,
    closeUpdateForm,
    searchMembers,
    updateMember,
  };
}
