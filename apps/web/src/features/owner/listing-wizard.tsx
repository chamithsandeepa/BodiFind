'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  ImagePlus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BATHROOM_LABELS,
  formatLkr,
  FURNISHING_LABELS,
  GENDER_LABELS,
  IMAGE_CONSTRAINTS,
  MEAL_LABELS,
  PARKING_LABELS,
  PROPERTY_TYPE_LABELS,
  propertyInputSchema,
  ROOM_TYPE_LABELS,
  type BathroomType,
  type FacilityDto,
  type FurnishingStatus,
  type GenderSuitability,
  type LocationDto,
  type MealOption,
  type ParkingOption,
  type PropertyDetailDto,
  type PropertyImageDto,
  type PropertyType,
  type RoomType,
  type UploadSignatureDto,
} from '@bodifind/contracts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Progress,
  Select,
  Textarea,
} from '@bodifind/ui';
import { apiFetch } from '@/lib/api';

const STEPS = [
  'Basic Info',
  'Pricing',
  'Location',
  'Details',
  'Facilities',
  'Images',
  'Review & Submit',
];

interface FormDataState {
  title: string;
  description: string;
  propertyType: PropertyType;
  roomType: RoomType;
  monthlyRentLkr: string;
  depositLkr: string;
  additionalCharges: string;
  locationId: string;
  publicAddressNote: string;
  latitude: string;
  longitude: string;
  genderSuitability: GenderSuitability;
  availableRooms: string;
  bathroomType: BathroomType;
  furnishing: FurnishingStatus;
  meals: MealOption;
  parking: ParkingOption;
  minimumStayMonths: string;
  houseRules: string;
  facilityIds: string[];
  contactPhone: string;
  whatsappNumber: string;
}

function buildInitialState(initial?: PropertyDetailDto): FormDataState {
  return {
    title: initial?.title || '',
    description: initial?.description || '',
    propertyType: initial?.propertyType || 'BOARDING_ROOM',
    roomType: initial?.roomType || 'SINGLE',
    monthlyRentLkr: initial?.monthlyRentLkr ? String(initial.monthlyRentLkr) : '',
    depositLkr:
      initial?.depositLkr !== null && initial?.depositLkr !== undefined
        ? String(initial.depositLkr)
        : '',
    additionalCharges: initial?.additionalCharges || '',
    locationId: initial?.location?.id || '',
    publicAddressNote: initial?.publicAddressNote || '',
    latitude:
      initial?.latitude !== null && initial?.latitude !== undefined
        ? String(initial.latitude)
        : '',
    longitude:
      initial?.longitude !== null && initial?.longitude !== undefined
        ? String(initial.longitude)
        : '',
    genderSuitability: initial?.genderSuitability || 'ANY',
    availableRooms:
      initial?.availableRooms !== undefined ? String(initial.availableRooms) : '1',
    bathroomType: initial?.bathroomType || 'ATTACHED',
    furnishing: initial?.furnishing || 'SEMI_FURNISHED',
    meals: initial?.meals || 'NOT_PROVIDED',
    parking: initial?.parking || 'NONE',
    minimumStayMonths:
      initial?.minimumStayMonths !== null && initial?.minimumStayMonths !== undefined
        ? String(initial.minimumStayMonths)
        : '',
    houseRules: initial?.houseRules || '',
    facilityIds: initial?.facilities?.map((f) => f.id) || [],
    contactPhone: initial?.owner?.phone || '',
    whatsappNumber: initial?.owner?.whatsappNumber || '',
  };
}

export function ListingWizard({ initialProperty }: { initialProperty?: PropertyDetailDto }) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [propertyId, setPropertyId] = React.useState<string | null>(initialProperty?.id ?? null);
  const [form, setForm] = React.useState<FormDataState>(() => buildInitialState(initialProperty));
  const [locations, setLocations] = React.useState<LocationDto[]>([]);
  const [facilities, setFacilities] = React.useState<FacilityDto[]>([]);
  const [images, setImages] = React.useState<PropertyImageDto[]>(initialProperty?.images ?? []);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [globalError, setGlobalError] = React.useState<string | null>(null);
  const [successNote, setSuccessNote] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([
      apiFetch<LocationDto[]>('/locations'),
      apiFetch<FacilityDto[]>('/facilities'),
    ])
      .then(([locRes, facRes]) => {
        setLocations((locRes.data ?? []).filter((l) => l.type !== 'PROVINCE'));
        setFacilities(facRes.data ?? []);
      })
      .catch(() => {
        setGlobalError('Could not load locations or facilities from the API.');
      });
  }, []);

  const updateField = <K extends keyof FormDataState>(key: K, value: FormDataState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleFacility = (id: string) => {
    setForm((prev) => ({
      ...prev,
      facilityIds: prev.facilityIds.includes(id)
        ? prev.facilityIds.filter((f) => f !== id)
        : [...prev.facilityIds, id],
    }));
  };

  const buildPayload = () => ({
    title: form.title,
    description: form.description,
    propertyType: form.propertyType,
    roomType: form.roomType,
    monthlyRentLkr: Number(form.monthlyRentLkr),
    depositLkr: form.depositLkr === '' ? null : Number(form.depositLkr),
    additionalCharges: form.additionalCharges,
    locationId: form.locationId,
    publicAddressNote: form.publicAddressNote,
    latitude: form.latitude === '' ? null : Number(form.latitude),
    longitude: form.longitude === '' ? null : Number(form.longitude),
    genderSuitability: form.genderSuitability,
    availableRooms: Number(form.availableRooms),
    bathroomType: form.bathroomType,
    furnishing: form.furnishing,
    meals: form.meals,
    parking: form.parking,
    minimumStayMonths: form.minimumStayMonths === '' ? null : Number(form.minimumStayMonths),
    houseRules: form.houseRules,
    facilityIds: form.facilityIds,
    contactPhone: form.contactPhone,
    whatsappNumber: form.whatsappNumber,
  });

  const validateFullForm = (): boolean => {
    const parsed = propertyInputSchema.safeParse(buildPayload());
    if (parsed.success) {
      setFieldErrors({});
      return true;
    }
    const nextErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || '');
      if (key && !nextErrors[key]) {
        nextErrors[key] = issue.message;
      }
    }
    setFieldErrors(nextErrors);
    setGlobalError('Please fix the highlighted fields before continuing.');
    return false;
  };

  const saveDraft = async (silent = false): Promise<string | null> => {
    setGlobalError(null);
    setSuccessNote(null);
    if (!validateFullForm()) return null;

    setSaving(true);
    try {
      const payload = buildPayload();
      const res = propertyId
        ? await apiFetch<PropertyDetailDto>(`/owner/properties/${propertyId}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
          })
        : await apiFetch<PropertyDetailDto>('/owner/properties', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
      setPropertyId(res.data.id);
      if (!silent) {
        setSuccessNote('Draft saved successfully.');
      }
      return res.data.id;
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Unable to save listing draft.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    setGlobalError(null);
    const id = await saveDraft(true);
    if (!id) return;

    setSaving(true);
    try {
      await apiFetch(`/owner/properties/${id}/submit`, { method: 'POST' });
      router.push('/owner/listings?submitted=1');
      router.refresh();
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Unable to submit listing for review.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadError(null);
    let activePropertyId = propertyId;
    if (!activePropertyId) {
      activePropertyId = await saveDraft(true);
      if (!activePropertyId) {
        setUploadError('Save valid listing details first before uploading photos.');
        return;
      }
    }

    if (images.length + files.length > IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY) {
      setUploadError(
        `You can upload at most ${IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY} photos per listing.`,
      );
      return;
    }

    for (const file of files) {
      if (
        !(IMAGE_CONSTRAINTS.ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)
      ) {
        setUploadError('Only JPEG, PNG, and WebP images are permitted. SVG and other files are blocked.');
        return;
      }
      if (file.size > IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES) {
        setUploadError(`"${file.name}" exceeds the 8 MB maximum file size.`);
        return;
      }
    }

    setUploading(true);
    setUploadProgress(5);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const sigRes = await apiFetch<UploadSignatureDto>(
          `/owner/properties/${activePropertyId}/images/signature`,
          { method: 'POST' },
        );
        const sig = sigRes.data;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', sig.apiKey);
        formData.append('timestamp', String(sig.timestamp));
        formData.append('signature', sig.signature);
        formData.append('folder', sig.folder);
        formData.append('allowed_formats', sig.allowedFormats);

        const uploadResp = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
          { method: 'POST', body: formData },
        );
        if (!uploadResp.ok) {
          throw new Error(`Upload failed for "${file.name}". Please retry.`);
        }
        const uploaded = (await uploadResp.json()) as {
          public_id: string;
          secure_url: string;
          width: number;
          height: number;
          bytes: number;
          format: string;
        };

        const confirmRes = await apiFetch<PropertyImageDto>(
          `/owner/properties/${activePropertyId}/images/confirm`,
          {
            method: 'POST',
            body: JSON.stringify({
              publicId: uploaded.public_id,
              secureUrl: uploaded.secure_url,
              width: uploaded.width,
              height: uploaded.height,
              bytes: uploaded.bytes,
              format: uploaded.format.toLowerCase(),
              isCover: images.length === 0 && i === 0,
              altText: form.title,
            }),
          },
        );
        setImages((prev) => [...prev, confirmRes.data]);
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setSuccessNote('Photos uploaded and attached to your listing.');
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Confirm Cloudinary credentials are configured on the backend.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSetCover = async (imageId: string) => {
    if (!propertyId) return;
    try {
      const orderedIds = images.map((img) => img.id);
      const res = await apiFetch<PropertyImageDto[]>(
        `/owner/properties/${propertyId}/images/order`,
        {
          method: 'PATCH',
          body: JSON.stringify({ orderedImageIds: orderedIds, coverImageId: imageId }),
        },
      );
      setImages(res.data);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to update cover photo.');
    }
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!propertyId) return;
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setImages(copy);
    try {
      const res = await apiFetch<PropertyImageDto[]>(
        `/owner/properties/${propertyId}/images/order`,
        {
          method: 'PATCH',
          body: JSON.stringify({ orderedImageIds: copy.map((i) => i.id) }),
        },
      );
      setImages(res.data);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to reorder photos.');
    }
  };

  const handleRemoveImage = async (imageId: string) => {
    if (!propertyId) return;
    try {
      await apiFetch(`/owner/properties/${propertyId}/images/${imageId}`, { method: 'DELETE' });
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to remove image.');
    }
  };

  const selectedLocation = locations.find((l) => l.id === form.locationId);
  const selectedFacilities = facilities.filter((f) => form.facilityIds.includes(f.id));

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="overflow-x-auto pb-2">
        <ol className="flex min-w-max items-center gap-2">
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <li key={label} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px]">
                    {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {globalError ? <Alert variant="danger">{globalError}</Alert> : null}
      {successNote ? <Alert variant="success">{successNote}</Alert> : null}

      <Card>
        <CardContent className="p-5 sm:p-8">
          {step === 0 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Step 1: Basic Information</h2>
              <div>
                <Label htmlFor="wiz-title">Listing title *</Label>
                <Input
                  id="wiz-title"
                  className="mt-1.5"
                  placeholder="e.g. Spacious single boarding room near Kelaniya University"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                />
                {fieldErrors.title ? <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p> : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wiz-type">Property type *</Label>
                  <Select
                    id="wiz-type"
                    className="mt-1.5"
                    value={form.propertyType}
                    onChange={(e) => updateField('propertyType', e.target.value as PropertyType)}
                  >
                    {(Object.entries(PROPERTY_TYPE_LABELS) as Array<[PropertyType, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-room">Room type *</Label>
                  <Select
                    id="wiz-room"
                    className="mt-1.5"
                    value={form.roomType}
                    onChange={(e) => updateField('roomType', e.target.value as RoomType)}
                  >
                    {(Object.entries(ROOM_TYPE_LABELS) as Array<[RoomType, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="wiz-desc">Description *</Label>
                <Textarea
                  id="wiz-desc"
                  className="mt-1.5 min-h-[140px]"
                  placeholder="Describe the room size, atmosphere, nearby bus routes, universities, water/electricity supply, and what makes it comfortable..."
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
                {fieldErrors.description ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Step 2: Pricing (LKR)</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wiz-rent">Monthly rent (LKR) *</Label>
                  <Input
                    id="wiz-rent"
                    type="number"
                    min={1}
                    step={500}
                    className="mt-1.5"
                    placeholder="e.g. 18000"
                    value={form.monthlyRentLkr}
                    onChange={(e) => updateField('monthlyRentLkr', e.target.value)}
                  />
                  {fieldErrors.monthlyRentLkr ? (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.monthlyRentLkr}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="wiz-deposit">Refundable deposit / key money (LKR)</Label>
                  <Input
                    id="wiz-deposit"
                    type="number"
                    min={0}
                    step={1000}
                    className="mt-1.5"
                    placeholder="Leave blank if none"
                    value={form.depositLkr}
                    onChange={(e) => updateField('depositLkr', e.target.value)}
                  />
                  {fieldErrors.depositLkr ? (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.depositLkr}</p>
                  ) : null}
                </div>
              </div>
              <div>
                <Label htmlFor="wiz-charges">Additional charges (optional)</Label>
                <Textarea
                  id="wiz-charges"
                  className="mt-1.5"
                  placeholder="e.g. Electricity billed separately, Wi-Fi Rs. 500/month, water included."
                  value={form.additionalCharges}
                  onChange={(e) => updateField('additionalCharges', e.target.value)}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Step 3: Location</h2>
              <div>
                <Label htmlFor="wiz-loc">City / town *</Label>
                <Select
                  id="wiz-loc"
                  className="mt-1.5"
                  value={form.locationId}
                  onChange={(e) => updateField('locationId', e.target.value)}
                >
                  <option value="">Select city or district...</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                      {loc.districtName ? ` (${loc.districtName})` : loc.type === 'DISTRICT' ? ' District' : ''}
                    </option>
                  ))}
                </Select>
                {fieldErrors.locationId ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.locationId}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="wiz-address">Public-safe area / landmark note *</Label>
                <Input
                  id="wiz-address"
                  className="mt-1.5"
                  placeholder="e.g. 400m from Dalugama junction (avoid exact private house number)"
                  value={form.publicAddressNote}
                  onChange={(e) => updateField('publicAddressNote', e.target.value)}
                />
                {fieldErrors.publicAddressNote ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.publicAddressNote}</p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wiz-lat">Latitude (optional, Sri Lanka)</Label>
                  <Input
                    id="wiz-lat"
                    type="number"
                    step="any"
                    className="mt-1.5"
                    placeholder="e.g. 6.9553"
                    value={form.latitude}
                    onChange={(e) => updateField('latitude', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="wiz-lng">Longitude (optional, Sri Lanka)</Label>
                  <Input
                    id="wiz-lng"
                    type="number"
                    step="any"
                    className="mt-1.5"
                    placeholder="e.g. 79.9220"
                    value={form.longitude}
                    onChange={(e) => updateField('longitude', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Step 4: Accommodation Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wiz-gender">Suitable for *</Label>
                  <Select
                    id="wiz-gender"
                    className="mt-1.5"
                    value={form.genderSuitability}
                    onChange={(e) =>
                      updateField('genderSuitability', e.target.value as GenderSuitability)
                    }
                  >
                    {(Object.entries(GENDER_LABELS) as Array<[GenderSuitability, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-rooms">Available rooms *</Label>
                  <Input
                    id="wiz-rooms"
                    type="number"
                    min={0}
                    max={200}
                    className="mt-1.5"
                    value={form.availableRooms}
                    onChange={(e) => updateField('availableRooms', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="wiz-bath">Bathroom</Label>
                  <Select
                    id="wiz-bath"
                    className="mt-1.5"
                    value={form.bathroomType}
                    onChange={(e) => updateField('bathroomType', e.target.value as BathroomType)}
                  >
                    {(Object.entries(BATHROOM_LABELS) as Array<[BathroomType, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-furnish">Furnishing</Label>
                  <Select
                    id="wiz-furnish"
                    className="mt-1.5"
                    value={form.furnishing}
                    onChange={(e) => updateField('furnishing', e.target.value as FurnishingStatus)}
                  >
                    {(Object.entries(FURNISHING_LABELS) as Array<[FurnishingStatus, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-meals">Meals</Label>
                  <Select
                    id="wiz-meals"
                    className="mt-1.5"
                    value={form.meals}
                    onChange={(e) => updateField('meals', e.target.value as MealOption)}
                  >
                    {(Object.entries(MEAL_LABELS) as Array<[MealOption, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-parking">Parking</Label>
                  <Select
                    id="wiz-parking"
                    className="mt-1.5"
                    value={form.parking}
                    onChange={(e) => updateField('parking', e.target.value as ParkingOption)}
                  >
                    {(Object.entries(PARKING_LABELS) as Array<[ParkingOption, string]>).map(
                      ([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ),
                    )}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="wiz-minstay">Minimum stay (months, optional)</Label>
                  <Input
                    id="wiz-minstay"
                    type="number"
                    min={1}
                    max={36}
                    className="mt-1.5"
                    value={form.minimumStayMonths}
                    onChange={(e) => updateField('minimumStayMonths', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wiz-phone">Contact phone number</Label>
                  <Input
                    id="wiz-phone"
                    className="mt-1.5"
                    placeholder="0771234567"
                    value={form.contactPhone}
                    onChange={(e) => updateField('contactPhone', e.target.value)}
                  />
                  {fieldErrors.contactPhone ? (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.contactPhone}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="wiz-wa">WhatsApp number</Label>
                  <Input
                    id="wiz-wa"
                    className="mt-1.5"
                    placeholder="0771234567"
                    value={form.whatsappNumber}
                    onChange={(e) => updateField('whatsappNumber', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="wiz-rules">House rules (optional)</Label>
                <Textarea
                  id="wiz-rules"
                  className="mt-1.5"
                  placeholder="e.g. No smoking, gate closes at 10 PM, visitors allowed in common area."
                  value={form.houseRules}
                  onChange={(e) => updateField('houseRules', e.target.value)}
                />
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Step 5: Facilities</h2>
              <p className="text-sm text-slate-600">Select all facilities available at your property.</p>
              <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {facilities.map((facility) => {
                  const checked = form.facilityIds.includes(facility.id);
                  return (
                    <label
                      key={facility.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition-colors ${
                        checked
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFacility(facility.id)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                      />
                      <span>{facility.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Step 6: Property Photos</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Upload up to 12 clear JPEG, PNG, or WebP photos (max 8 MB each). Images upload
                  directly to Cloudinary via signed backend authorization.
                </p>
              </div>

              {uploadError ? <Alert variant="warning">{uploadError}</Alert> : null}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="h-8 w-8 text-emerald-600" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-slate-900">
                  {uploading ? 'Uploading photos...' : 'Click to choose property photos'}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {images.length} / {IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY} uploaded · JPEG, PNG, WebP only
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading || images.length >= IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY}
                  className="sr-only"
                  onChange={handleImageFiles}
                />
              </label>

              {uploading ? <Progress value={uploadProgress} /> : null}

              {images.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <div className="relative aspect-[16/10] bg-slate-100">
                        <img
                          src={img.secureUrl}
                          alt={img.altText || `Photo ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {img.isCover ? (
                          <Badge variant="solid" className="absolute left-2 top-2">
                            <Star className="h-3 w-3 fill-white" /> Cover
                          </Badge>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-1 p-2">
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={idx === 0}
                            onClick={() => handleMoveImage(idx, -1)}
                            aria-label="Move photo earlier"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={idx === images.length - 1}
                            onClick={() => handleMoveImage(idx, 1)}
                            aria-label="Move photo later"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <div className="flex gap-1">
                          {!img.isCover ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleSetCover(img.id)}
                            >
                              Set cover
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveImage(img.id)}
                            aria-label="Remove photo"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  <ImagePlus className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>You can also save your draft and add photos later once Cloudinary is configured.</span>
                </div>
              )}
            </div>
          ) : null}

          {step === 6 ? (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-900">Step 7: Review &amp; Submit</h2>
              <p className="text-sm text-slate-600">
                Review your listing before submitting. New listings stay hidden from public search
                until an administrator approves them.
              </p>

              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Title</p>
                  <p className="font-semibold text-slate-900">{form.title || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Type / Room</p>
                  <p className="font-medium text-slate-900">
                    {PROPERTY_TYPE_LABELS[form.propertyType]} · {ROOM_TYPE_LABELS[form.roomType]}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Monthly Rent</p>
                  <p className="font-bold text-emerald-800">
                    {form.monthlyRentLkr ? formatLkr(Number(form.monthlyRentLkr)) : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Deposit</p>
                  <p className="font-medium text-slate-900">
                    {form.depositLkr ? formatLkr(Number(form.depositLkr)) : 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">
                    {selectedLocation?.name || '—'} · {form.publicAddressNote || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Suitability &amp; Rooms</p>
                  <p className="font-medium text-slate-900">
                    {GENDER_LABELS[form.genderSuitability]} · {form.availableRooms} room(s)
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Facilities ({selectedFacilities.length})</p>
                  <p className="text-slate-800">
                    {selectedFacilities.map((f) => f.name).join(', ') || 'None selected'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Uploaded Photos</p>
                  <p className="text-slate-800">{images.length} photo(s)</p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Navigation Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <Button
              type="button"
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" isLoading={saving} onClick={() => saveDraft(false)}>
                Save draft
              </Button>
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                  Next step
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button type="button" isLoading={saving} onClick={handleSubmitForReview}>
                  Submit for approval
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
