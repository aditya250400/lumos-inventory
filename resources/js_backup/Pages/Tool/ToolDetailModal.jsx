import ClientPagination, { useClientPagination } from '@/Components/ClientPagination';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardTitle } from '@/Components/ui/card';
import { Dialog, DialogContent, DialogTitle } from '@/Components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { formatDateIndo } from '@/lib/utils';
import { IconChevronLeft, IconChevronRight, IconPhoto, IconPrinter, IconLoader2 } from '@tabler/icons-react';
import { useEffect, useMemo, useRef, useState } from 'react';

function getYoutubeEmbedUrl(url) {
    if (!url) return null;

    const match = url.match(
        /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    );

    return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

export default function ToolDetailModal({ open, onOpenChange, tool }) {
    const opnames = useClientPagination(tool?.stock_opname_history ?? [], 10);

    const loans = useClientPagination(tool?.loan_history ?? [], 10);

    const youtubeEmbedUrl = getYoutubeEmbedUrl(tool?.youtube_url);

    const handlePrintLabel = () => {
        if (!tool) return;

        window.open(route('tools.label-pdf', tool.tool_code), '_blank');
    };

    /*
     * ============================================================
     * IMAGES
     * ============================================================
     */

    const images = tool?.images ?? [];

    const primaryImageIndex = Math.max(
        0,
        images.findIndex((image) => image.is_primary),
    );

    const primaryImage = images[primaryImageIndex] ?? images[0] ?? null;

    /*
     * ============================================================
     * IMAGE VIEWER
     * ============================================================
     */

    const [selectedImageIndex, setSelectedImageIndex] = useState(null);

    const thumbnailContainerRef = useRef(null);

    const imageViewerOpen = selectedImageIndex !== null;

    /*
     * ============================================================
     * OPEN IMAGE
     * ============================================================
     */

    const openImageViewer = (index) => {
        if (images.length === 0) return;

        setSelectedImageIndex(index);
    };

    /*
     * ============================================================
     * CLOSE IMAGE
     * ============================================================
     */

    const closeImageViewer = () => {
        setSelectedImageIndex(null);
    };

    /*
     * ============================================================
     * PREVIOUS IMAGE
     * ============================================================
     */

    const showPreviousImage = () => {
        setSelectedImageIndex((current) => {
            if (current === null || images.length === 0) {
                return current;
            }

            return current === 0 ? images.length - 1 : current - 1;
        });
    };

    /*
     * ============================================================
     * NEXT IMAGE
     * ============================================================
     */

    const showNextImage = () => {
        setSelectedImageIndex((current) => {
            if (current === null || images.length === 0) {
                return current;
            }

            return current === images.length - 1 ? 0 : current + 1;
        });
    };

    /*
     * ============================================================
     * SCROLL THUMBNAILS
     * ============================================================
     */

    const scrollThumbnails = (direction) => {
        if (!thumbnailContainerRef.current) {
            return;
        }

        thumbnailContainerRef.current.scrollBy({
            left: direction === 'left' ? -220 : 220,
            behavior: 'smooth',
        });
    };

    /*
     * ============================================================
     * KEYBOARD NAVIGATION
     * ============================================================
     */

    useEffect(() => {
        if (!imageViewerOpen) {
            return;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                showPreviousImage();
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault();
                showNextImage();
            }

            if (event.key === 'Escape') {
                event.preventDefault();
                closeImageViewer();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [imageViewerOpen]);

    /*
     * ============================================================
     * RENDER
     * ============================================================
     */

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-h-[95dvh] w-[calc(100%-1rem)] max-w-7xl overflow-y-auto overflow-x-hidden p-4 sm:p-6">
                    <div className="flex w-full min-w-0 flex-col">
                        {/* =================================================
                    HEADER
                ================================================== */}

                        <div className="mb-4 flex min-w-0 flex-col items-start justify-between gap-3 lg:flex-row lg:items-center">
                            <div className="w-full min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h1 className="min-w-0 break-words text-xl font-bold sm:text-2xl">{tool?.name}</h1>

                                    <Button
                                        onClick={handlePrintLabel}
                                        className="hidden lg:mr-5 lg:inline-flex"
                                        size="sm"
                                        variant="blue"
                                    >
                                        <IconPrinter />
                                        Cetak Label
                                    </Button>
                                </div>

                                <div className="mt-2 flex flex-wrap gap-2">
                                    <Badge>{tool?.tool_code}</Badge>
                                    <Badge>{tool?.inventory_type === 'internal' ? 'Internal' : 'Eksternal'}</Badge>
                                    <Badge>{tool?.status}</Badge>
                                    <Badge>
                                        {`${tool?.accessories_count > 0 ? tool?.accessories_count : 'Tidak ada'} kelengkapan`}
                                    </Badge>
                                </div>

                                <Button onClick={handlePrintLabel} className="mt-3 lg:hidden" size="sm" variant="blue">
                                    <IconPrinter />
                                    Cetak Label
                                </Button>
                            </div>
                        </div>

                        {/* =================================================
                    MAIN CONTENT
                ================================================== */}

                        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
                            {/* =================================================
                        FOTO
                    ================================================== */}

                            <Card>
                                <CardContent className="pt-6">
                                    {primaryImage ? (
                                        <>
                                            {/* ===============================
                                        PRIMARY IMAGE
                                    ================================ */}

                                            <button
                                                type="button"
                                                onClick={() => openImageViewer(primaryImageIndex)}
                                                className="group mb-3 block h-64 w-full overflow-hidden rounded-lg"
                                                title="Klik untuk melihat foto"
                                            >
                                                <img
                                                    src={primaryImage.url}
                                                    alt={tool?.name}
                                                    className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.02] group-hover:opacity-90"
                                                />
                                            </button>

                                            {/* ===============================
                                        THUMBNAILS
                                    ================================ */}

                                            {images.length > 1 && (
                                                <div className="flex items-center gap-2">
                                                    {/* PANAH KIRI */}
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-9 shrink-0"
                                                        onClick={() => scrollThumbnails('left')}
                                                        aria-label="Scroll thumbnail ke kiri"
                                                    >
                                                        <IconChevronLeft className="size-4" />
                                                    </Button>

                                                    {/* THUMBNAIL LIST */}
                                                    <div
                                                        ref={thumbnailContainerRef}
                                                        className="flex min-w-0 flex-1 gap-2 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                                    >
                                                        {images.map((img, index) => (
                                                            <button
                                                                key={img.id}
                                                                type="button"
                                                                onClick={() => openImageViewer(index)}
                                                                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 transition ${
                                                                    index === primaryImageIndex
                                                                        ? 'border-blue-500'
                                                                        : 'border-transparent hover:border-gray-300'
                                                                }`}
                                                                title="Lihat foto"
                                                            >
                                                                <img
                                                                    src={img.url}
                                                                    alt={`${tool?.name} ${index + 1}`}
                                                                    className="h-full w-full object-cover"
                                                                />

                                                                {/* PRIMARY BADGE */}
                                                                {img.is_primary && (
                                                                    <span className="absolute bottom-0 left-0 right-0 bg-blue-500/90 px-1 py-0.5 text-[9px] font-medium text-white">
                                                                        Utama
                                                                    </span>
                                                                )}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    {/* PANAH KANAN */}
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-9 shrink-0"
                                                        onClick={() => scrollThumbnails('right')}
                                                        aria-label="Scroll thumbnail ke kanan"
                                                    >
                                                        <IconChevronRight className="size-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="flex h-64 w-full items-center justify-center rounded-lg bg-muted">
                                            <IconPhoto className="size-10 text-muted-foreground/50" />
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* =================================================
                        INFO KANAN
                    ================================================== */}

                            <div className="flex min-w-0 flex-col gap-4">
                                <div className="grid min-w-0 grid-cols-2 gap-3">
                                    <InfoBox
                                        label="Lokasi"
                                        value={
                                            tool?.location
                                                ? tool?.location.parent?.name
                                                    ? `${tool?.location.name} (${tool?.location.parent.name})`
                                                    : tool?.location.name
                                                : '-'
                                        }
                                    />

                                    <InfoBox label="Stok" value={`${tool?.stock} Unit`} />

                                    <InfoBox label="Digunakan Oleh" value={tool?.used_by?.name ?? 'Semua Staff'} />

                                    <InfoBox label="Kategori" value={tool?.category?.name ?? '-'} />
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {/* ATRIBUT */}
                                    <Card>
                                        <CardContent className="pt-4">
                                            <p className="mb-2 text-sm font-semibold">
                                                Atribut Kategori &quot;
                                                {tool?.category?.name}
                                                &quot;
                                            </p>

                                            <div className="scroll-bar max-h-40 space-y-2 overflow-y-auto pr-1">
                                                {(tool?.attributes_show ?? []).length === 0 ? (
                                                    <p className="text-sm text-muted-foreground">Tidak ada atribut</p>
                                                ) : (
                                                    tool?.attributes_show.map((attr) => (
                                                        <div key={attr.field_name} className="text-sm">
                                                            <p className="text-muted-foreground">{attr.field_name}</p>

                                                            <p className="font-medium">{attr.value || '-'}</p>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                    {/* KELENGKAPAN */}
                                    <Card>
                                        <CardContent className="pt-4">
                                            <div className="mb-2 flex items-center justify-between">
                                                <p className="text-sm font-semibold">Kelengkapan</p>

                                                <span className="text-xs text-muted-foreground">
                                                    {(tool?.accessories ?? []).length} Item
                                                </span>
                                            </div>

                                            <div className="scroll-bar max-h-40 space-y-2 overflow-y-auto pr-1">
                                                {(tool?.accessories ?? []).length === 0 ? (
                                                    <p className="text-sm text-muted-foreground">
                                                        Tidak ada kelengkapan
                                                    </p>
                                                ) : (
                                                    tool.accessories.map((acc, i) => (
                                                        <div
                                                            key={acc.id ?? `${acc.name}-${i}`}
                                                            className="flex items-center gap-1 text-sm"
                                                        >
                                                            <span className="text-muted-foreground">{i + 1}.</span>

                                                            <span className="font-medium">{acc.name}</span>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* CATATAN */}
                                    <Card className="col-span-full">
                                        <CardTitle className="my-2 pl-6 text-sm font-semibold">Catatan</CardTitle>
                                        <CardContent className="max-h-32 overflow-y-auto lg:max-h-20">
                                            <p className="whitespace-pre-wrap text-sm">{tool?.note || '-'}</p>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>

                        {/* =================================================
    VIDEO PREVIEW TOOL
================================================== */}

                        {youtubeEmbedUrl && (
                            <Card className="mt-6">
                                <CardContent className="p-4 sm:p-6">
                                    <div className="mb-3">
                                        <p className="text-sm font-semibold">Video Preview Tool</p>
                                        <p className="text-xs text-muted-foreground">
                                            Video kondisi dan informasi visual tool
                                        </p>
                                    </div>

                                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                                        <iframe
                                            src={youtubeEmbedUrl}
                                            title={`Video preview ${tool?.name}`}
                                            className="h-full w-full"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            referrerPolicy="strict-origin-when-cross-origin"
                                            allowFullScreen
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* =================================================
                    RIWAYAT STOCK OPNAME
                ================================================== */}

                        <Card className="mt-6">
                            <CardContent className="p-0">
                                <p className="p-4 text-sm font-semibold">Riwayat Stock Opname</p>

                                <div className="w-full min-w-0 overflow-x-auto">
                                    <Table className="min-w-[850px]">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="px-4">#</TableHead>

                                                <TableHead>Tanggal</TableHead>

                                                <TableHead>Stok Sistem</TableHead>

                                                <TableHead>Stok Fisik</TableHead>

                                                <TableHead>Selisih</TableHead>

                                                <TableHead>Status</TableHead>
                                                <TableHead>Alasan Perbedaan Stok</TableHead>

                                                <TableHead>Catatan</TableHead>
                                            </TableRow>
                                        </TableHeader>

                                        <TableBody>
                                            {opnames.pagedItems.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={7}
                                                        className="py-6 text-center text-muted-foreground"
                                                    >
                                                        Belum ada riwayat stock opname
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                opnames.pagedItems.map((row, index) => (
                                                    <TableRow key={row.id}>
                                                        <TableCell className="px-4">
                                                            {(opnames.page - 1) * opnames.perPage + index + 1}
                                                        </TableCell>

                                                        <TableCell>{formatDateIndo(row.date)}</TableCell>

                                                        <TableCell>{row.system_stock}</TableCell>

                                                        <TableCell>{row.physical_stock}</TableCell>

                                                        <TableCell>{row.difference}</TableCell>

                                                        <TableCell>{row.status}</TableCell>
                                                        <TableCell>{row.discrepancy_reason || '-'}</TableCell>

                                                        <TableCell>{row.note || '-'}</TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                                <ClientPagination
                                    page={opnames.page}
                                    setPage={opnames.setPage}
                                    totalPages={opnames.totalPages}
                                    total={opnames.total}
                                    from={opnames.from}
                                    to={opnames.to}
                                    label="Riwayat Stock Opname"
                                />
                            </CardContent>
                        </Card>

                        {/* =================================================
                    RIWAYAT PEMINJAMAN
                ================================================== */}

                        <Card className="mt-6">
                            <CardContent className="p-0">
                                <p className="p-4 text-sm font-semibold">Riwayat Peminjaman</p>
                                <div className="w-full min-w-0 overflow-x-auto">
                                    <Table className="min-w-[650px]">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="px-4">#</TableHead>

                                                <TableHead>Kode Pinjam</TableHead>

                                                <TableHead>Dipinjam Oleh</TableHead>

                                                <TableHead>Tanggal Pinjam</TableHead>

                                                <TableHead>Tanggal Kembali</TableHead>

                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>

                                        <TableBody>
                                            {loans.pagedItems.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={6}
                                                        className="py-6 text-center text-muted-foreground"
                                                    >
                                                        Belum ada riwayat peminjaman
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                loans.pagedItems.map((row, index) => (
                                                    <TableRow key={row.id}>
                                                        <TableCell className="px-4">
                                                            {(loans.page - 1) * loans.perPage + index + 1}
                                                        </TableCell>

                                                        <TableCell>{row.loan_code}</TableCell>

                                                        <TableCell>{row.loan_by ?? '-'}</TableCell>

                                                        <TableCell>{formatDateIndo(row.loan_date)}</TableCell>

                                                        <TableCell>
                                                            {row.return_date ? formatDateIndo(row.return_date) : '-'}
                                                        </TableCell>

                                                        <TableCell>{row.status}</TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>

                                <ClientPagination
                                    page={loans.page}
                                    setPage={loans.setPage}
                                    totalPages={loans.totalPages}
                                    total={loans.total}
                                    from={loans.from}
                                    to={loans.to}
                                    label="Riwayat Stock Opname"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </DialogContent>
            </Dialog>

            {/* =====================================================
                IMAGE VIEWER MODAL
            ====================================================== */}

            <Dialog
                open={imageViewerOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        closeImageViewer();
                    }
                }}
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-h-[95vh] max-w-[95vw] border-0 bg-transparent p-0 shadow-none outline-none"
                >
                    <DialogTitle className="sr-only">Preview Foto {tool?.name}</DialogTitle>

                    {selectedImageIndex !== null && images[selectedImageIndex] && (
                        <div className="relative flex h-[90vh] w-full items-center justify-center">
                            {/* =================================
                                    FOTO UTAMA MODAL
                                ================================== */}

                            <img
                                src={images[selectedImageIndex].url}
                                alt={`${tool?.name} ${selectedImageIndex + 1}`}
                                className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain lg:max-w-[65vw] xl:max-w-[55vw]"
                            />

                            {/* =================================
                                    PANAH KIRI
                                ================================== */}

                            {images.length > 1 && (
                                <button
                                    type="button"
                                    onClick={showPreviousImage}
                                    className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow-lg transition hover:bg-black/80 sm:left-4"
                                    aria-label="Foto sebelumnya"
                                >
                                    <IconChevronLeft className="size-6" />
                                </button>
                            )}

                            {/* =================================
                                    PANAH KANAN
                                ================================== */}

                            {images.length > 1 && (
                                <button
                                    type="button"
                                    onClick={showNextImage}
                                    className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow-lg transition hover:bg-black/80 sm:right-4"
                                    aria-label="Foto berikutnya"
                                >
                                    <IconChevronRight className="size-6" />
                                </button>
                            )}

                            {/* =================================
                                    COUNTER
                                ================================== */}

                            {images.length > 1 && (
                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                                    {selectedImageIndex + 1} / {images.length}
                                </div>
                            )}

                            {/* =================================
                                    CLOSE
                                ================================== */}

                            <button
                                type="button"
                                onClick={closeImageViewer}
                                className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-black/70 text-xl text-white shadow-lg transition hover:bg-black/90"
                                aria-label="Tutup preview"
                            >
                                ×
                            </button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

/*
 * ============================================================
 * BADGE
 * ============================================================
 */

function Badge({ children }) {
    return (
        <span className={`rounded-full border border-blue-500 px-3 py-1 text-xs font-medium text-blue-600`}>
            {children}
        </span>
    );
}

/*
 * ============================================================
 * INFO BOX
 * ============================================================
 */

function InfoBox({ label, value }) {
    return (
        <div className="min-w-0 rounded-lg border p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{label}</p>

            <p className="mt-1 break-words text-sm font-semibold sm:text-base">{value}</p>
        </div>
    );
}
