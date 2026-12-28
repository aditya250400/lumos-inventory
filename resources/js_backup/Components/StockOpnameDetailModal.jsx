import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { formatDateIndo } from '@/lib/utils';
import { IconDownload, IconFileSpreadsheet, IconFilter, IconPdf, IconPrinter } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import ToolStatusBadge from './ToolStatusBadge';
import ClientPagination, { useClientPagination } from './ClientPagination';
import { IconPhoto, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

export default function StockOpnameDetailModal({ open, onOpenChange, stockOpname }) {
    const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);

    //untuk image modal
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const [loadingExport, setLoadingExport] = useState(null);

    const allDetails = stockOpname?.details ?? [];

    const differenceDetails = allDetails.filter(
        (detail) => Number(detail.physical_stock) !== Number(detail.system_stock),
    );

    const filteredDetails = showDifferencesOnly ? differenceDetails : allDetails;

    const pagination = useClientPagination(filteredDetails, 50);

    // Reset filter dan pagination ketika modal dibuka dengan stock opname berbeda
    useEffect(() => {
        if (open) {
            setShowDifferencesOnly(false);
        }
    }, [stockOpname?.id, open]);

    if (!stockOpname) {
        return null;
    }

    const details = pagination.pagedItems;

    const locationName = stockOpname.location
        ? stockOpname.location.parent?.name
            ? `${stockOpname.location.name} (${stockOpname.location.parent.name})`
            : stockOpname.location.name
        : '-';

    const differenceCount = differenceDetails.length;

    // image preview
    const openImageViewer = (detail) => {
        const images = detail.images ?? [];

        if (!images.length) return;

        setSelectedImage({
            images,
            toolName: detail.tool_name,
        });

        const primaryIndex = images.findIndex((image) => image.is_primary);

        setSelectedImageIndex(primaryIndex >= 0 ? primaryIndex : 0);
    };

    // image navigation
    const showPreviousImage = () => {
        setSelectedImageIndex((current) => (current === 0 ? selectedImage.images.length - 1 : current - 1));
    };

    const showNextImage = () => {
        setSelectedImageIndex((current) => (current === selectedImage.images.length - 1 ? 0 : current + 1));
    };

    // handle export excel
    const handleExport = async (kind) => {
        if (loadingExport) return;

        setLoadingExport(kind);

        try {
            const response = await axios.get(route(`reports.stock-opnames.export.${kind}`), {
                params: {
                    stock_opname_id: stockOpname.id,
                    location_id: stockOpname.location?.id ?? '',
                    date_from: stockOpname.created_at?.slice(0, 10) ?? '',
                    date_to: stockOpname.created_at?.slice(0, 10) ?? '',
                    location: stockOpname.location?.slug ?? '',
                    created_by: stockOpname.createdBy?.id ?? '',
                },
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(
                new Blob([response.data], {
                    type: response.headers['content-type'],
                }),
            );

            const link = document.createElement('a');

            link.href = url;

            const now = new Date();

            const date = now
                .toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                })
                .replace(/\//g, '-');

            const time = now.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });

            link.download = `detail-stock-opname-${stockOpname.id}-${date}_${time}.${kind === 'excel' ? 'xlsx' : 'pdf'}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success('Export berhasil');
        } catch (error) {
            console.error('Export gagal:', error);
            toast.error('Export gagal');
        } finally {
            setLoadingExport(null);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                onOpenChange(value);

                if (!value) {
                    setShowDifferencesOnly(false);
                }
            }}
        >
            <DialogContent className="max-h-[90vh] max-w-7xl overflow-y-auto">
                <DialogHeader>
                    <div className="flex flex-col gap-3 pr-8 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <DialogTitle className="text-xl">
                                Detail Stock Opname {locationName} - {formatDateIndo(stockOpname.created_at)}
                            </DialogTitle>

                            <DialogDescription className="mt-1">
                                Detail pemeriksaan stok fisik pada lokasi {locationName}.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* SUMMARY */}
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Dibuat Oleh</p>

                        <p className="mt-1 font-semibold">{stockOpname.createdBy.name}</p>
                    </div>

                    <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Kategori yang Dicek</p>

                        <p className="mt-1 font-semibold">{stockOpname.category?.name ?? 'Semua Kategori'}</p>
                    </div>

                    <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Status</p>

                        <div className="mt-1">
                            <ToolStatusBadge status={stockOpname.status} />
                        </div>
                    </div>

                    <div className="rounded-lg border p-3">
                        <p className="text-xs text-muted-foreground">Selisih</p>

                        <p className={`mt-1 font-semibold ${differenceCount > 0 ? 'text-red-500' : 'text-green-600'}`}>
                            {differenceCount > 0 ? `${differenceCount} tool` : 'Tidak ada selisih'}
                        </p>
                    </div>
                </div>

                {/* NOTE */}
                {stockOpname.note && (
                    <div className="rounded-lg border bg-muted/30 p-3">
                        <p className="text-xs font-medium text-muted-foreground">Catatan Stock Opname</p>

                        <p className="mt-1 whitespace-pre-wrap text-sm">{stockOpname.note}</p>
                    </div>
                )}

                {/* FILTER */}
                <div className="flex flex-row items-center justify-between gap-3">
                    <Button
                        type="button"
                        className="w-full lg:w-fit"
                        variant={showDifferencesOnly ? 'slate' : 'outline'}
                        size="sm"
                        disabled={differenceCount === 0}
                        onClick={() => {
                            setShowDifferencesOnly((current) => !current);
                        }}
                    >
                        <IconFilter className="size-4" />

                        {showDifferencesOnly
                            ? 'Tampilkan Semua'
                            : `Tampilkan Selisih${differenceCount > 0 ? ` (${differenceCount})` : ''}`}
                    </Button>

                    <Button
                        className="w-full lg:w-fit"
                        variant="green"
                        size="sm"
                        disabled={loadingExport !== null}
                        onClick={() => handleExport('excel')}
                    >
                        <IconFileSpreadsheet className="size-4" />

                        {loadingExport === 'excel' ? 'Memproses...' : 'Export Excel'}
                    </Button>
                </div>

                {/* TABLE */}
                <div className="max-h-[50vh] overflow-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="px-4">No</TableHead>
                                <TableHead>Foto</TableHead>
                                <TableHead>Kode Tool</TableHead>
                                <TableHead>Nama Tool</TableHead>
                                <TableHead className="text-center">Stok Sistem</TableHead>
                                <TableHead className="text-center">Stok Fisik</TableHead>
                                <TableHead className="text-center">Selisih</TableHead>
                                <TableHead>Alasan Perbedaan Stok</TableHead>
                                <TableHead>Catatan</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {details.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                                        {showDifferencesOnly
                                            ? 'Tidak ada tool yang memiliki selisih.'
                                            : 'Tidak ada detail stock opname.'}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                details.map((detail, index) => {
                                    const difference = Number(detail.physical_stock) - Number(detail.system_stock);

                                    return (
                                        <TableRow key={detail.id}>
                                            <TableCell className="px-4">{pagination.from + index}</TableCell>
                                            <TableCell>
                                                {(() => {
                                                    const images = detail.images ?? [];

                                                    const primaryImage =
                                                        images.find((image) => image.is_primary) ?? images[0];

                                                    return primaryImage ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => openImageViewer(detail)}
                                                            className="group size-14 overflow-hidden rounded-lg border bg-muted"
                                                            title="Klik untuk melihat detail foto"
                                                        >
                                                            <img
                                                                src={primaryImage.url}
                                                                alt={detail.tool_name}
                                                                className="size-full object-cover transition group-hover:scale-105"
                                                            />
                                                        </button>
                                                    ) : (
                                                        <div className="flex size-14 items-center justify-center rounded-lg bg-muted">
                                                            <IconPhoto className="size-6 text-muted-foreground" />
                                                        </div>
                                                    );
                                                })()}
                                            </TableCell>

                                            <TableCell className="font-medium">{detail.tool_code}</TableCell>

                                            <TableCell>{detail.tool_name}</TableCell>

                                            <TableCell className="text-center">{detail.system_stock}</TableCell>

                                            <TableCell className="text-center">{detail.physical_stock}</TableCell>

                                            <TableCell
                                                className={`text-center font-semibold ${
                                                    difference === 0 ? 'text-green-600' : 'text-red-500'
                                                }`}
                                            >
                                                {difference === 0
                                                    ? 'Tidak ada selisih'
                                                    : difference < 0
                                                      ? `Kurang ${Math.abs(difference)}`
                                                      : `Lebih ${difference}`}
                                            </TableCell>

                                            <TableCell>{detail.discrepancy_reason ?? '-'}</TableCell>

                                            <TableCell>{detail.note ?? '-'}</TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* PAGINATION */}
                <ClientPagination
                    page={pagination.page}
                    setPage={pagination.setPage}
                    totalPages={pagination.totalPages}
                    total={pagination.total}
                    from={pagination.from}
                    to={pagination.to}
                    perPage={pagination.perPage}
                    label={showDifferencesOnly ? 'tool berselisih' : 'tool'}
                />

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Tutup
                    </Button>
                </DialogFooter>
            </DialogContent>

            {/* // image preview */}
            <Dialog
                open={!!selectedImage}
                onOpenChange={(open) => {
                    if (!open) setSelectedImage(null);
                }}
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-h-[95vh] max-w-[95vw] border-0 bg-transparent p-0 shadow-none"
                >
                    {selectedImage && (
                        <div className="relative flex h-[85vh] w-full items-center justify-center">
                            <img
                                src={selectedImage.images[selectedImageIndex]?.url}
                                alt={selectedImage.toolName}
                                className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain"
                            />

                            {selectedImage.images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={showPreviousImage}
                                        className="absolute left-3 flex size-11 items-center justify-center rounded-full bg-black/60 text-white"
                                    >
                                        <IconChevronLeft className="size-6" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={showNextImage}
                                        className="absolute right-3 flex size-11 items-center justify-center rounded-full bg-black/60 text-white"
                                    >
                                        <IconChevronRight className="size-6" />
                                    </button>

                                    <div className="absolute bottom-4 rounded-full bg-black/70 px-3 py-1 text-sm text-white">
                                        {selectedImageIndex + 1} / {selectedImage.images.length}
                                    </div>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={() => setSelectedImage(null)}
                                className="absolute right-3 top-3 size-9 rounded-full bg-black/70 text-xl text-white"
                            >
                                ×
                            </button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </Dialog>
    );
}
