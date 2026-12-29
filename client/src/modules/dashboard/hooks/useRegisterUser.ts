import { useState } from "react";
import { toast } from "sonner";
import { registerApi } from "../dashboard.api";
import type { MemberFormValues, RegistrationOptions } from "../dashboard.types";
import { toCreateMemberDto } from "../dashboard.mapper";

export function useRegisterUser() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const openAddForm = () => setIsAddModalOpen(true);
  const closeAddForm = () => setIsAddModalOpen(false);

  const saveMember = async (
    values: MemberFormValues,
    villages: RegistrationOptions["villages"],
    families: RegistrationOptions["families"],
  ) => {
    const userData = toCreateMemberDto(values, villages, families);

    if (!userData.gabisaId) {
      throw new Error("Please select a valid Gabisa");
    }

    const response = await registerApi(userData);

    closeAddForm();
    toast.success(response.data.message);
  };

  return {
    isAddModalOpen,
    openAddForm,
    closeAddForm,
    saveMember,
  };
}
