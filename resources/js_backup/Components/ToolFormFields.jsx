import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { Dialog, DialogContent, DialogTitle } from '@/Components/ui/dialog';
import { IconCamera, IconPhoto, IconPlus, IconStar, IconTrash, IconLoader2 } from '@tabler/icons-react';
import { useRef, useState } from 'react';
import { compressImage } from '@/lib/compressImage';
import { toast } from 'sonner';
import { Button } from './ui/button';

export default function ToolFormFields({
    data,
    setData,
    errors,
    categories,
    locations,
    STATUS_OPTIONS,
    users,
    updateAccessories,
    addAccessories,
    removeAccessories,
    lockCategory,
    INVENTORY_TYPE_OPTIONS,
    lockLocation,
    images,
    onAddImages,
    onRemoveImage,
    onSetPrimaryImage,
}) {
    const [selectedImage, setSelectedImage] = useState(null);

    // untuk loading upload foto
    const [isProcessingImages, setIsProcessingImages] = useState(false);
    const [processingCount, setProcessingCount] = useState(0);

    // Input file tersembunyi: satu untuk galeri, satu untuk kamera
    const galleryInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const selectedCategory = categories.find((c) => String(c.id) === String(data.category_id));

    const selectedLocation = locations.find((location) => String(location.id) === String(data.location_id));

    const locationDisplay = lockLocation
        ? `${lockLocation.name}${lockLocation.parent?.name ? ` (${lockLocation.parent.name})` : ''}`
        : selectedLocation
          ? `${selectedLocation.name}${selectedLocation.parent?.name ? ` (${selectedLocation.parent.name})` : ''}`
          : '';

    const categoryAttributes = selectedCategory?.attributes ?? [];

    const getAttrValue = (attributeId) => data.attributes.find((a) => a.tool_attribute_id === attributeId)?.value ?? '';

    const setAttrValue = (attributeId, value) => {
        const others = data.attributes.filter((a) => a.tool_attribute_id !== attributeId);

        setData('attributes', [
            ...others,
            {
                tool_attribute_id: attributeId,
                value,
            },
        ]);
    };

    // =====================================================
    // HANDLER FOTO (dipakai oleh input galeri & kamera)
    // =====================================================

    const handleFiles = async (e) => {
        const files = Array.from(e.target.files ?? []);

        // Reset input supaya file yang sama bisa dipilih lagi
        e.target.value = '';

        if (files.length === 0) return;

        if (isProcessingImages) {
            toast.warning('Sedang memproses foto. Tunggu sebentar.');
            return;
        }

        // Hanya image yang diperbolehkan
        const invalidFiles = files.filter((file) => !file.type.startsWith('image/'));

        if (invalidFiles.length > 0) {
            toast.error('File tidak valid. Hanya file gambar yang diperbolehkan.');
            return;
        }

        try {
            setIsProcessingImages(true);
            setProcessingCount(files.length);

            const compressedFiles = await Promise.all(
                files.map((file) =>
                    compressImage(file, {
                        maxWidth: 1600,
                        maxHeight: 1600,
                        quality: 0.8,
                        type: 'image/jpeg',
                    }),
                ),
            );

            onAddImages(compressedFiles);

            toast.success(`${compressedFiles.length} foto berhasil diproses.`);
        } catch (error) {
            console.error('Gagal compress gambar:', error);

            toast.error('Gagal memproses gambar. Silakan coba lagi.');
        } finally {
            setIsProcessingImages(false);
            setProcessingCount(0);
        }
    };

    return (
        <>
            <div className="space-y-6">
                {/* Informasi Dasar Tool */}
                <div>
                    <p className="mb-3 text-sm font-semibold">Informasi Dasar Tool</p>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Kategori */}
                        <div className="grid gap-2">
                            <Label>Kategori Tool</Label>

                            <Select
                                value={data.category_id ? String(data.category_id) : ''}
                                onValueChange={(value) => setData('category_id', value)}
                                disabled={Boolean(lockCategory)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih kategori">{lockCategory?.name}</SelectValue>
                                </SelectTrigger>

                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={String(category.id)}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {errors.category_id && <p className="text-sm text-red-500">{errors.category_id}</p>}
                        </div>

                        {/* Lokasi */}
                        <div className="grid gap-2">
                            <Label>Lokasi</Label>

                            <Select
                                value={data.location_id ? String(data.location_id) : ''}
                                onValueChange={(value) => setData('location_id', value)}
                                disabled={Boolean(lockLocation)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih lokasi">{locationDisplay}</SelectValue>
                                </SelectTrigger>

                                <SelectContent>
                                    {locations.map((location) => (
                                        <SelectItem key={location.id} value={String(location.id)}>
                                            {location.name}

                                            {location.parent?.name && (
                                                <span className="font-bold"> ({location.parent.name})</span>
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {errors.location_id && <p className="text-sm text-red-500">{errors.location_id}</p>}
                        </div>

                        {/* Nama Tool */}
                        <div className="grid gap-2">
                            <Label>Nama Tool</Label>

                            <Input
                                placeholder="Masukkan nama tool"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                            />

                            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                        </div>

                        {/* Stok */}
                        <div className="grid gap-2">
                            <Label>Stok</Label>

                            <Input
                                type="number"
                                min={1}
                                value={data.stock}
                                onChange={(e) => setData('stock', e.target.value)}
                            />

                            {errors.stock && <p className="text-sm text-red-500">{errors.stock}</p>}
                        </div>

                        {/* Tipe Inventory */}
                        <div className="grid gap-2">
                            <Label>Tipe Inventory</Label>

                            <Select
                                value={data.inventory_type}
                                onValueChange={(value) => setData('inventory_type', value)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih tipe" />
                                </SelectTrigger>

                                <SelectContent>
                                    {INVENTORY_TYPE_OPTIONS.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {errors.inventory_type && <p className="text-sm text-red-500">{errors.inventory_type}</p>}
                        </div>

                        {/* Digunakan Oleh */}
                        <div className="grid gap-2">
                            <Label>Digunakan Oleh</Label>

                            <Select
                                value={data.used_by ? String(data.used_by) : 'none'}
                                onValueChange={(value) => setData('used_by', value === 'none' ? '' : value)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua Staff" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="none">Semua Staff</SelectItem>

                                    {users.map((user) => (
                                        <SelectItem key={user.id} value={String(user.id)}>
                                            {user.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {errors.used_by && <p className="text-sm text-red-500">{errors.used_by}</p>}
                        </div>

                        {/* Status Tool */}
                        <div className="grid gap-2">
                            <Label>Status Tool</Label>

                            <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>

                                <SelectContent>
                                    {STATUS_OPTIONS.map((status) => (
                                        <SelectItem key={status.label} value={status.value}>
                                            {status.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
                        </div>

                        {/* Catatan */}
                        <div className="grid gap-2">
                            <Label>Catatan</Label>

                            <Textarea
                                value={data.note}
                                onChange={(e) => setData('note', e.target.value)}
                                className="min-h-[38px]"
                            />

                            {errors.note && <p className="text-sm text-red-500">{errors.note}</p>}
                        </div>

                        {/* Link youtube */}
                        <div className="col-span-full grid gap-2">
                            <Label htmlFor="youtube_url">Link Video YouTube</Label>

                            <Input
                                id="youtube_url"
                                type="url"
                                placeholder="https://www.youtube.com/watch?v=xxxxxxxxxxx"
                                value={data.youtube_url ?? ''}
                                onChange={(e) => setData('youtube_url', e.target.value)}
                            />

                            <p className="text-xs text-muted-foreground">
                                Masukkan link video YouTube untuk preview kondisi tool. Video disarankan menggunakan
                                visibilitas Unlisted.
                            </p>

                            {errors.youtube_url && <p className="text-sm text-red-500">{errors.youtube_url}</p>}
                        </div>
                    </div>
                </div>

                {/* Atribut dinamis sesuai kategori */}
                {selectedCategory && categoryAttributes.length > 0 && (
                    <div>
                        <p className="mb-2 text-sm font-semibold">
                            Atribut kategori &quot;
                            {selectedCategory.name}
                            &quot;
                        </p>

                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {categoryAttributes.map((attribute) => (
                                    <div key={attribute.id} className="grid gap-2">
                                        <Label>{attribute.field_name}</Label>

                                        <Input
                                            className="bg-white"
                                            value={getAttrValue(attribute.id)}
                                            onChange={(e) => setAttrValue(attribute.id, e.target.value)}
                                        />

                                        {errors[`attributes.${attribute.id}`] && (
                                            <p className="text-sm text-red-500">
                                                {errors[`attributes.${attribute.id}`]}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <p className="mt-3 text-xs text-blue-600">
                                Field ini berganti otomatis kalau kategori di atas diubah
                            </p>
                        </div>
                    </div>
                )}

                {/* tambah accessories */}

                <div className="flex items-center justify-between">
                    <Label>
                        Kelengkapan <span className="text-muted-foreground">(opsional)</span>
                    </Label>
                </div>

                {data.accessories.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                        Belum ada kelengkapan. Klik "Tambah Kelengkapan" untuk menambahkan kelengkapan lainnya
                    </p>
                )}

                {data.accessories.map((sub, index) => (
                    <div key={index} className="space-y-3 rounded-lg border p-3">
                        {/* Nama + Delete */}
                        <div className="flex items-start gap-2">
                            <div className="flex-1 space-y-1">
                                <Label htmlFor={`accessories-${index}`}>Kelengkapan {index + 1}</Label>
                                <Input
                                    id={`accessories-${index}`}
                                    value={sub.name}
                                    onChange={(e) => updateAccessories(index, 'name', e.target.value)}
                                />

                                {errors[`accessories.${index}.name`] && (
                                    <p className="text-sm text-red-500">{errors[`accessories.${index}.name`]}</p>
                                )}
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-600"
                                onClick={() => removeAccessories(index)}
                            >
                                <IconTrash className="size-4" />
                            </Button>
                        </div>
                    </div>
                ))}

                {/* Tambah Sub kategori */}
                <Button type="button" variant="outline" size="lg" className="w-full" onClick={addAccessories}>
                    <IconPlus className="size-4" />
                    Tambah Kelengkapan
                </Button>

                {/* Foto Tool */}
                <div>
                    <p className="mb-2 text-lg font-semibold">Foto Tool</p>

                    <div className="rounded-lg border p-4">
                        <Label className="mb-2 block">Tambah foto (bisa lebih dari satu)</Label>

                        <div className="flex flex-wrap gap-3">
                            {images.map((image) => (
                                <div key={image.key} className="w-24 text-center">
                                    <div className="relative">
                                        {/* Thumbnail */}
                                        <button
                                            type="button"
                                            onClick={() => setSelectedImage(image)}
                                            className="block cursor-zoom-in rounded-lg"
                                            title="Klik untuk melihat foto"
                                        >
                                            <img
                                                src={image.previewUrl}
                                                alt="Preview foto tool"
                                                className={`h-24 w-24 rounded-lg border-2 object-cover transition hover:scale-[1.02] hover:opacity-80 ${
                                                    image.isPrimary ? 'border-blue-500' : 'border-transparent'
                                                }`}
                                            />
                                        </button>

                                        {/* Tombol hapus */}
                                        <button
                                            type="button"
                                            onClick={() => onRemoveImage(image.key)}
                                            className="absolute -right-2 -top-2 z-10 flex size-5 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600"
                                            title="Hapus foto"
                                        >
                                            <IconTrash className="size-3" />
                                        </button>

                                        {/* Label utama */}
                                        {image.isPrimary && (
                                            <span className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded bg-blue-500 px-1 text-[10px] text-white">
                                                <IconStar className="size-2.5" />
                                                Utama
                                            </span>
                                        )}
                                    </div>

                                    {/* Jadikan utama */}
                                    {!image.isPrimary ? (
                                        <button
                                            type="button"
                                            onClick={() => onSetPrimaryImage(image.key)}
                                            className="mt-1 text-[11px] text-blue-600 hover:underline"
                                        >
                                            Jadikan foto utama
                                        </button>
                                    ) : null}
                                </div>
                            ))}

                            {/* Tombol Galeri */}
                            <button
                                type="button"
                                disabled={isProcessingImages}
                                onClick={() => galleryInputRef.current?.click()}
                                className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-muted-foreground transition hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <IconPhoto className="size-6" />
                                <span className="text-xs">Galeri</span>
                            </button>

                            {/* Tombol Kamera */}
                            <button
                                type="button"
                                disabled={isProcessingImages}
                                onClick={() => cameraInputRef.current?.click()}
                                className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-muted-foreground transition hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <IconCamera className="size-6" />
                                <span className="text-xs">Kamera</span>
                            </button>

                            {/* Loading proses foto */}
                            {isProcessingImages && (
                                <div className="flex w-full items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950">
                                    <IconLoader2 className="size-6 animate-spin text-blue-600" />

                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                                            Sedang memproses foto...
                                        </p>

                                        <p className="text-xs text-blue-600 dark:text-blue-400">
                                            Mengompres {processingCount} foto. Mohon tunggu sebentar.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Input tersembunyi: galeri (boleh banyak foto) */}
                            <input
                                ref={galleryInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={handleFiles}
                            />

                            {/* Input tersembunyi: kamera belakang (1 foto per ambil) */}
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="hidden"
                                onChange={handleFiles}
                            />
                        </div>

                        <p className="mt-3 text-xs text-muted-foreground">
                            Foto ini akan tersimpan setelah tool berhasil disimpan
                        </p>
                    </div>
                </div>
            </div>

            {/* =====================================================
    MODAL PREVIEW FOTO
===================================================== */}
            <Dialog
                open={Boolean(selectedImage)}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedImage(null);
                    }
                }}
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-h-[95vh] max-w-[95vw] border-0 bg-transparent p-0 shadow-none outline-none"
                >
                    <DialogTitle className="sr-only">Preview Foto Tool</DialogTitle>

                    {selectedImage && (
                        <div className="relative flex max-h-[90vh] max-w-[95vw] items-center justify-center">
                            {/* Gambar */}
                            <img
                                src={selectedImage.previewUrl}
                                alt="Foto tool"
                                className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain"
                            />

                            {/* Tombol X */}
                            <button
                                type="button"
                                onClick={() => setSelectedImage(null)}
                                className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-black/70 text-white shadow-lg transition hover:bg-black/90"
                                aria-label="Tutup preview"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-5"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
