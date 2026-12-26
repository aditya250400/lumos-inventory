<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ToolsResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'tool_code' => $this->tool_code,
            'name' => $this->name,
            'stock' => $this->stock,
            'inventory_type' => $this->inventory_type,
            'status' => $this->status,
            'note' => $this->note,
            'youtube_url' => $this->youtube_url,
            'location' => $this->whenLoaded('location', function () {
                return [
                    'id' => $this->location->id,
                    'name' => $this->location->name,
                    'parent' => $this->location->relationLoaded('parent')
                        ? [
                            'id' => $this->location->parent?->id,
                            'name' => $this->location->parent?->name,
                        ]
                        : null,
                ];
            }),
            'category' => $this->whenLoaded('category', function () {
                return [
                    'id' => $this->category->id,
                    'name' => $this->category->name,
                    'slug' => $this->category->slug,
                ];
            }),
            'used_by' => $this->whenLoaded('usedBy', function () {
                return [
                    'id' => $this->usedBy->id,
                    'name' => $this->usedBy->name,
                ];
            }),

            'accessories' => $this->whenLoaded('accessories', function () {
                return $this->accessories->map(fn($accessory) => [
                    'id' => $accessory->id,
                    'name' => $accessory->name,
                ]);
            }),
            'accessories_count' => $this->accessories_count,



            // foto utama (is_primary) dipakai buat card grid, fallback ke foto pertama kalau
            // gak ada yang ditandai primary, null kalau emang belum ada foto sama sekali
            'primary_image' => $this->whenLoaded('images', function () {
                $primary = $this->images->firstWhere('is_primary', true) ?? $this->images->first();
                return $primary ? asset('storage/' . $primary->name) : null;
            }),

            // SEMUA foto (bukan cuma yang utama) — dipakai EditToolModal buat nampilin
            // & ngelola tiap foto satu-satu (hapus/jadikan utama), butuh id per foto
            'images' => $this->whenLoaded('images', function () {
                return $this->images->map(fn($image) => [
                    'id' => $image->id,
                    'url' => asset('storage/' . $image->name),
                    'is_primary' => (bool) $image->is_primary,
                ]);
            }),

            // di-map jadi { "Kapasitas": "1TB", "Interface": "NVMe" } biar gampang dipakai
            // sebagai kolom dinamis di tabel (lihat diskusi attrMap sebelumnya)
            'attributes' => $this->whenLoaded('attributeValues', function () {
                return $this->attributeValues->map(fn($attributeValue) => [
                    'tool_attribute_id' => $attributeValue->tool_attribute_id,
                    'field_name' => $attributeValue->attribute->field_name,
                    'value' => $attributeValue->value,
                ])->values();
            }),

            // digunain buat detail tool modal
            'attributes_show' => $this->whenLoaded('attributeValues', function () {
                return $this->attributeValues->map(fn($attributeValue) => [
                    'field_name' => $attributeValue->attribute->field_name,
                    'value' => $attributeValue->value,
                ]);
            }),

            'stock_opname_history' => $this->whenLoaded('stockOpnameDetails', function () {
                return $this->stockOpnameDetails->map(function ($detail) {
                    $difference = $detail->physical_stock - $detail->system_stock;

                    return [
                        'id' => $detail->id,
                        'date' => $detail->stockOpname?->created_at,
                        'system_stock' => $detail->system_stock,
                        'physical_stock' => $detail->physical_stock,
                        'difference' => $difference,
                        'status' => match (true) {
                            $difference === 0 => 'Tidak ada selisih',
                            $difference < 0 => 'Kurang ' . abs($difference),
                            default => 'Lebih ' . $difference,
                        },
                        'discrepancy_reason' => $detail->discrepancy_reason,
                        'note' => $detail->note,
                    ];
                });
            }),


            'loan_history' => $this->whenLoaded('loans', function () {
                return $this->loans->map(fn($loan) => [
                    'id' => $loan->id,
                    'loan_code' => $loan->loan_code,
                    'loan_by' => optional($loan->loanBy)->name,
                    'loan_date' => $loan->loan_date,
                    'return_date' => $loan->return_date,
                    'status' => $loan->status,
                ]);
            }),


            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
