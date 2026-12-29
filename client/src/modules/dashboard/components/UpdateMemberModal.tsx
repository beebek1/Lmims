import { useEffect, useState } from "react";
import type {
  AvatarProps,
  UpdateMemberModalProps,
} from "../dashboard.types";

function Avatar({ member }: AvatarProps) {
  const initials = member.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-xs font-semibold text-gray-600">
      {initials}

      {member.photoUrl && (
        <img
          src={member.photoUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}


function SearchForm({
  onClose,
  onOpenMember,
  onSearch,
  members,
  isSearching,
  isLoading,
}: Omit<UpdateMemberModalProps, "isOpen">) {
  const [searchTerm, setSearchTerm] = useState("");

  const typed = searchTerm.trim();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typed) {
        onSearch(typed);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [typed, onSearch]);

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-slate-900/40 p-4">
      <div className="m-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">
        <div className="px-6 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            Update member
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search by Member ID or full name.
          </p>

          <input
            autoFocus
            type="text"
            autoComplete="off"
            value={searchTerm}
            placeholder="e.g. G8-001 or Sonam Gurung"
            className="mt-4 h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-800 outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {/* Search results */}
          {typed && (
            <div className="mt-3 space-y-2">
              {isSearching ? (
                <p className="py-4 text-center text-sm text-gray-500">
                  Searching members...
                </p>
              ) : members.length > 0 ? (
                  members.map((member) => (
                    <button
                      key={member.memberId}
                      type="button"
                      onClick={() => onOpenMember(member)}
                      className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-md"
                    >
                      <Avatar member={member} />

                      <div className="min-w-0 flex-1">
                        {/* Name and ID */}
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-blue-800">
                            {member.fullName}
                          </p>

                          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                            {member.memberId}
                          </span>
                        </div>

                        {/* Location and family */}
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1.5">
                            {member.village
                              ? `${member.village.name}, ${member.village.gabisa.name}`
                              : "No village assigned"}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <span className="text-gray-400">◉    </span>
                            {member.family?.name ?? "No family assigned"}
                          </span>
                        </div>
                      </div>

                      {/* Select */}
                      <span className="shrink-0 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-all duration-200 group-hover:border-blue-200 group-hover:bg-blue-600 group-hover:text-white">
                        Select →
                      </span>
                    </button>
                  ))
              ) : (
                <p className="py-4 text-center text-sm text-gray-500">
                  No matching members found.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end rounded-b-xl border-t border-gray-200 bg-gray-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function UpdateMemberModal({
  isOpen,
  ...props
}: UpdateMemberModalProps) {
  return isOpen ? <SearchForm {...props} /> : null;
}

export default UpdateMemberModal;