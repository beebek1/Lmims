
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { US_STATES } from './data';
import SearchSelect, {
  inputClass,
  labelClass,
} from './SearchSelect';

import LoadingButton from '../../../shared/components/LoadingButton';

import type {
  AddMemberModalProps,
  MemberFormValues,
  TextFieldName,
  USState,
} from '../dashboard.types';

import type { Option } from './SearchSelect';

const EMPTY_MEMBER: MemberFormValues = {
  firstName: '',
  middleName: '',
  lastName: '',
  dob: '',
  phoneNumber: '',
  email: '',
  gabisaName: '',
  villageName: '',
  usStreetAddress: '',
  apartment: '',
  city: '',
  usState: '',
  zip: '',
  familyName: '',
  photo: null,
  photoUrl: null,
};

const TABS = [
  { name: 'Personal', title: 'Personal & Contact Information' },
  { name: 'Address', title: 'Village & U.S. Mailing Address' },
  { name: 'Family', title: 'Family Association' },
];

const buttonClass =
  'cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors';

function MemberForm({
  onClose,
  onSave,
  isEditing = false,
  initialValues,
  villages,
  families,
  isSaving,
  
}: Omit<AddMemberModalProps, 'isOpen'>) {
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);

  const [member, setMember] = useState<MemberFormValues>(
    initialValues ?? EMPTY_MEMBER,
  );

  const [preview, setPreview] = useState<string | null>(
    initialValues?.photoUrl ?? null,
  );

  const isLast = step === TABS.length - 1;
  const today = new Date().toLocaleDateString('en-CA');

  const update = <K extends keyof MemberFormValues>(
    key: K,
    value: MemberFormValues[K],
  ) => {
    setMember((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const bind = (key: TextFieldName) => ({
    name: key,
    value: member[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      update(key, event.target.value),
    className: inputClass,
  });

  // Get unique Gabisas from villages.
  const gabisaOptions: Option[] = Array.from(
    new Map(
      villages.map((village) => [
        village.gabisaId,
        {
          id: village.gabisaId,
          name: village.gabisaName,
        },
      ]),
    ).values(),
  );

  // Show the VDC under each village.
  const villageOptions: Option[] = villages.map(
    (village) => ({
      id: village.id,
      name: village.name,
      description: `VDC: ${village.gabisaName}`,
    }),
  );

  // Show the family head under each family.
  const familyOptions: Option[] = families.map(
    (family) => ({
      id: family.id,
      name: family.name,
      description: `Family Head: ${
        family.familyHead?.fullName ?? 'Not assigned'
      }`,
    }),
  );

  const handlePhotoChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Photo must be 2 MB or smaller.');
      return;
    }

    update('photo', file);
    setPreview(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    update('photo', null);
    update('photoUrl', null);
    setPreview(null);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isLast) {
      await onSave(member);
      return;
    }

    setReached(Math.max(reached, step + 1));
    setStep(step + 1);
  };

  const goTo = (
    next: number,
    form: HTMLFormElement | null,
  ) => {
    if (next > step && !form?.reportValidity()) return;

    if (next < step && !form?.checkValidity()) {
      setReached(step);
    }

    setStep(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-slate-900/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="m-auto w-full max-w-2xl rounded-xl bg-white text-gray-800 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            {isEditing ? 'Update member' : 'Add member'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer text-2xl leading-none text-gray-500 hover:text-gray-900"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-gray-200 px-6">
          {TABS.map((tab, index) => {
            const done = index < reached && index !== step;

            return (
              <button
                key={tab.name}
                type="button"
                disabled={index > reached}
                onClick={(event) =>
                  goTo(index, event.currentTarget.form)
                }
                className={`-mb-px cursor-pointer border-b-2 pb-2 text-left text-sm font-medium disabled:cursor-default ${
                  index === step
                    ? 'border-blue-800 text-blue-800'
                    : done
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-gray-500'
                }`}
              >
                <span className="mr-2">
                  {done ? '✓' : `0${index + 1}`}
                </span>
                {tab.name}
              </button>
            );
          })}
        </div>

        <div className="px-6 py-4">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            {TABS[step].title}
          </h3>

          {/* Personal Information */}
          {step === 0 && (
            <>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-500">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Member"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    '?'
                  )}
                </div>

                <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-xs hover:bg-blue-50">
                  Change photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="sr-only"
                    onChange={handlePhotoChange}
                  />
                </label>

                {preview && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="cursor-pointer text-xs text-gray-600 hover:text-gray-900"
                  >
                    Remove
                  </button>
                )}

                <span className="text-xs text-gray-500">
                  JPG or PNG, max 2 MB
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label>
                  <span className={labelClass}>First name</span>
                  <input {...bind('firstName')} required />
                </label>

                <label>
                  <span className={labelClass}>
                    Middle name (optional)
                  </span>
                  <input {...bind('middleName')} />
                </label>

                <label>
                  <span className={labelClass}>Last name</span>
                  <input {...bind('lastName')} required />
                </label>

                <label>
                  <span className={labelClass}>Date of birth</span>
                  <input
                    {...bind('dob')}
                    type="date"
                    max={today}
                    required
                  />
                </label>

                <label>
                  <span className={labelClass}>Phone</span>
                  <input
                    {...bind('phoneNumber')}
                    type="tel"
                    required
                  />
                </label>

                <label>
                  <span className={labelClass}>Email</span>
                  <input
                    {...bind('email')}
                    type="email"
                    required
                  />
                </label>
              </div>
            </>
          )}

          {/* Address Information */}
          {step === 1 && (
            <div className="grid gap-3 sm:grid-cols-6">
              <SearchSelect
                className="sm:col-span-3"
                label="Gabisa / VDC"
                options={gabisaOptions}
                value={member.gabisaName}
                onChange={(value) => {
                  update('gabisaName', value);

                  const selectedVillage = villages.find(
                    (village) =>
                      village.name === member.villageName,
                  );

                  if (
                    selectedVillage &&
                    selectedVillage.gabisaName !== value
                  ) {
                    update('villageName', '');
                  }
                }}
                required
              />

              <SearchSelect
                className="sm:col-span-3"
                label="Village"
                options={villageOptions}
                value={member.villageName}
                onChange={(value) =>
                  update('villageName', value)
                }
                onSelectOption={(option) => {
                  const selectedVillage = villages.find(
                    (village) => village.id === option.id,
                  );

                  if (selectedVillage) {
                    update(
                      'gabisaName',
                      selectedVillage.gabisaName,
                    );
                  }
                }}
                allowNew
                required
              />

              <label className="sm:col-span-4">
                <span className={labelClass}>
                  Street address
                </span>
                <input {...bind('usStreetAddress')} required />
              </label>

              <label className="sm:col-span-2">
                <span className={labelClass}>
                  Apt / Unit (optional)
                </span>
                <input {...bind('apartment')} />
              </label>

              <label className="sm:col-span-2">
                <span className={labelClass}>City</span>
                <input {...bind('city')} required />
              </label>

              <SearchSelect
                className="sm:col-span-2"
                label="State"
                options={US_STATES.map((name, id) => ({
                  id,
                  name,
                }))}
                value={member.usState}
                onChange={(value) =>
                  update('usState', value as USState)
                }
                required
              />

              <label className="sm:col-span-2">
                <span className={labelClass}>ZIP code</span>
                <input
                  {...bind('zip')}
                  inputMode="numeric"
                  pattern="\d{5}(-\d{4})?"
                  title="5 digits, or ZIP+4"
                  required
                />
              </label>
            </div>
          )}

          {/* Family Information */}
          {step === 2 && (
            <SearchSelect
              label="Family"
              options={familyOptions}
              value={member.familyName}
              onChange={(value) =>
                update('familyName', value)
              }
              allowNew
              required
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between rounded-b-xl border-t border-gray-200 bg-gray-50 px-6 py-3">
          <button
            type="button"
            onClick={(event) =>
              step === 0
                ? onClose()
                : goTo(step - 1, event.currentTarget.form)
            }
            className={`${buttonClass} border border-gray-300 bg-white text-gray-700 hover:bg-gray-100`}
          >
            {step === 0 ? 'Cancel' : 'Previous'}
          </button>

          <LoadingButton
            type="submit"
            loading={isSaving}
            loadingText="Saving..."
            disabled={isSaving}
            className={`${buttonClass} bg-blue-800 text-white hover:bg-blue-900`}
          >
            {!isLast
              ? "Next"
              : isEditing
                ? "Save changes"
                : "Add member"}
          </LoadingButton>
        </div>
      </form>
    </div>
  );
}

function AddMemberModal({
  isOpen,
  ...props
}: AddMemberModalProps) {
  if (!isOpen) return null;

  return <MemberForm {...props} />;
}

export default AddMemberModal;
