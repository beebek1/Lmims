import type {
  CreateMemberDto,
  Family,
  Member,
  MemberFormValues,
  RegistrationOptions,
} from "./dashboard.types";

/* The only place where one shape is converted into another. */

const findByName = <T extends { name: string }>(items: T[], name: string) =>
  items.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());

const splitFullName = (fullName: string) => {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  const lastName = rest.pop() ?? "";

  return { firstName, middleName: rest.join(" "), lastName };
};

/** Backend member -> edit form */
export const toFormValues = (member: Member): MemberFormValues => ({
  memberId: member.memberId,
  ...splitFullName(member.fullName),
  dob: member.dob,
  email: member.email,
  phoneNumber: member.phoneNumber,
  usState: member.usState,
  usStreetAddress: member.usStreetAddress,
  apartment: member.apartment ?? "",
  city: member.city,
  zip: member.zip,
  gabisaName: member.village?.gabisa.name ?? "",
  villageName: member.village?.name ?? "",
  familyName: member.family?.name ?? "",
  photo: null,
  photoUrl: member.photoUrl,
});

/** Form -> register request body */
export const toCreateMemberDto = (
  values: MemberFormValues,
  villages: RegistrationOptions["villages"],
  families: Family[],
  profilePicture?: string,
): CreateMemberDto => {
  if (!values.usState) throw new Error("State is required");

  const village = villages.find(
    (item) =>
      item.name.toLowerCase() === values.villageName.trim().toLowerCase() &&
      item.gabisaName.toLowerCase() === values.gabisaName.trim().toLowerCase(),
  );

  const family = findByName(families, values.familyName);

  return {
    profilePicture,
    fullName: [values.firstName, values.middleName, values.lastName]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" "),
    dob: values.dob,
    email: values.email.trim(),
    phoneNumber: values.phoneNumber.trim(),
    usState: values.usState,
    usStreetAddress: values.usStreetAddress.trim(),
    apartment: values.apartment.trim() || undefined,
    city: values.city.trim(),
    zip: values.zip.trim(),
    villageName: values.villageName.trim(),
    gabisaId: village?.gabisaId,
    familyId: family?.id,
    familyName: family ? undefined : values.familyName.trim(),
  };
};
