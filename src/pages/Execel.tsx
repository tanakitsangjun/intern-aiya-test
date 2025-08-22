import React, { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { ProductsService } from '../services/product_api'
import type { CreateProductReq } from '../models/requests/product_create_req'
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	getPaginationRowModel,
	flexRender,
	type ColumnDef,
	type SortingState,
	type PaginationState,
} from '@tanstack/react-table'

type ParsedRow = Partial<CreateProductReq> & Record<string, unknown>

interface InvalidRowDetail {
	index: number
	reason: string
	original: ParsedRow
}

interface ImportResultItem {
	index: number
	status: 'success' | 'failed'
	message?: string
}

function chunkArray<T>(items: T[], size: number): T[][] {
	if (size <= 0) return [items]
	const chunks: T[][] = []
	for (let i = 0; i < items.length; i += size) {
		chunks.push(items.slice(i, i + size))
	}
	return chunks
}

function coerceCreateProduct(row: ParsedRow): CreateProductReq {
	const nameCandidate = (row.namep ?? row.name ?? row.product_name ?? row.productName ?? '').toString().trim()
	const categoryCandidate = Number(
		(row.category_id as unknown) ?? row.categoryId ?? row.category ?? row.categoryID ?? 0
	)
	const priceCandidate = Number((row.price as unknown) ?? row.cost ?? row.unit_price ?? 0)
	const descriptionCandidate = (row.description ?? row.desc ?? '').toString()
	const imageUrlCandidate = (row.image_url ?? row.imageUrl ?? row.image ?? '').toString()
	return {
		namep: nameCandidate,
		category_id: Number.isFinite(categoryCandidate) ? categoryCandidate : 0,
		description: descriptionCandidate,
		price: Number.isFinite(priceCandidate) ? priceCandidate : 0,
		image_url: imageUrlCandidate,
	}
}

function validateCreateProduct(item: CreateProductReq): string | null {
	if (!item.namep) return 'namep is required'
	if (!Number.isFinite(item.category_id) || item.category_id <= 0) return 'category_id must be > 0'
	if (!Number.isFinite(item.price) || item.price < 0) return 'price must be >= 0'
	return null
}

function Excel(): React.ReactElement {
	const [fileName, setFileName] = useState<string>('')
	const [validRequests, setValidRequests] = useState<CreateProductReq[]>([])
	const [invalidRows, setInvalidRows] = useState<InvalidRowDetail[]>([])
	const [importing, setImporting] = useState<boolean>(false)
	const [progress, setProgress] = useState<number>(0)
	const [results, setResults] = useState<ImportResultItem[]>([])
	const [sorting, setSorting] = useState<SortingState>([])
	const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

	const columns = useMemo<ColumnDef<CreateProductReq, unknown>[]>(
		() => [
			{ accessorKey: 'namep', header: 'namep' },
			{ accessorKey: 'category_id', header: 'category_id' },
			{ accessorKey: 'description', header: 'description' },
			{ accessorKey: 'price', header: 'price' },
			{ accessorKey: 'image_url', header: 'image_url' },
		],
		[]
	)

	const table = useReactTable({
		data: validRequests,
		columns,
		state: { sorting, pagination },
		onSortingChange: setSorting,
		onPaginationChange: setPagination,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
	})

	const totalRows = useMemo(() => validRequests.length + invalidRows.length, [validRequests.length, invalidRows.length])

	async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
		const file = event.target.files?.[0]
		if (!file) return
		setFileName(file.name)
		await parseFile(file)
	}

	async function parseFile(file: File): Promise<void> {
		setValidRequests([])
		setInvalidRows([])
		setResults([])
		setProgress(0)
		try {
			const arrayBuffer = await file.arrayBuffer()
			const workbook = XLSX.read(arrayBuffer, { type: 'array' })
			const firstSheetName = workbook.SheetNames[0]
			const sheet = workbook.Sheets[firstSheetName]
			const rawRows = XLSX.utils.sheet_to_json<ParsedRow>(sheet, { defval: '' })

			const nextValid: CreateProductReq[] = []
			const nextInvalid: InvalidRowDetail[] = []

			rawRows.forEach((row, idx) => {
				const candidate = coerceCreateProduct(row)
				const error = validateCreateProduct(candidate)
				if (error) {
					nextInvalid.push({ index: idx + 2, reason: error, original: row }) // +2 accounts for header row
				} else {
					nextValid.push(candidate)
				}
			})

			setValidRequests(nextValid)
			setInvalidRows(nextInvalid)
		} catch {
			setInvalidRows([{ index: 0, reason: 'Failed to parse file', original: {} }])
		}
	}

	async function handleDownloadTemplate(): Promise<void> {
		const ws = XLSX.utils.json_to_sheet([
			{ namep: 'Yonex Astrox 88D Pro', category_id: 1, description: 'Badminton Racket', price: 5990, image_url: 'https://example.com/image.jpg' },
		])
		const wb = XLSX.utils.book_new()
		XLSX.utils.book_append_sheet(wb, ws, 'Products')
		XLSX.writeFile(wb, 'products_template.xlsx')
	}

	async function handleImport(): Promise<void> {
		if (validRequests.length === 0 || importing) return
		setImporting(true)
		setResults([])
		setProgress(0)
		const service = new ProductsService()
		const batches = chunkArray(validRequests, 5)
		const total = validRequests.length
		let completed = 0
		const newResults: ImportResultItem[] = []
		for (const batch of batches) {
			await Promise.all(
				batch.map(async (item, batchIndex) => {
					const globalIndex = completed + batchIndex
					try {
						await service.createProduct(item)
						newResults.push({ index: globalIndex, status: 'success' })
					} catch {
						newResults.push({ index: globalIndex, status: 'failed', message: 'API error' })
					}
				})
			)
			completed += batch.length
			setProgress(Math.round((completed / total) * 100))
		}
		setResults(newResults)
		setImporting(false)
	}

	return (
		<div className="p-6 space-y-6">
			<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100/50 shadow-lg">
				<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
					<div>
						<h2 className="text-xl font-semibold text-slate-800">นำเข้าสินค้าจากไฟล์ Excel</h2>
						<p className="text-sm text-slate-500">รองรับไฟล์ .xlsx, .xls, .csv โดย header ควรเป็น: namep, category_id, description, price, image_url</p>
					</div>
					<div className="flex gap-3">
						<label className="inline-flex items-center px-4 py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700 cursor-pointer">
							<input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />
							<span>เลือกไฟล์</span>
						</label>
						<button onClick={handleDownloadTemplate} className="px-4 py-2 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50">ดาวน์โหลดเทมเพลต</button>
					</div>
				</div>
				{fileName && (
					<p className="mt-3 text-sm text-slate-600">ไฟล์ที่เลือก: <span className="font-medium">{fileName}</span></p>
				)}
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100/50 shadow-lg">
					<p className="text-slate-500 text-sm">จำนวนแถวทั้งหมด</p>
					<p className="text-2xl font-bold text-slate-800">{totalRows}</p>
				</div>
				<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-green-100/50 shadow-lg">
					<p className="text-slate-500 text-sm">ข้อมูลที่พร้อมนำเข้า</p>
					<p className="text-2xl font-bold text-green-600">{validRequests.length}</p>
				</div>
				<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-amber-100/50 shadow-lg">
					<p className="text-slate-500 text-sm">ข้อมูลที่ไม่ถูกต้อง</p>
					<p className="text-2xl font-bold text-amber-600">{invalidRows.length}</p>
				</div>
			</div>

			{invalidRows.length > 0 && (
				<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-amber-200/70 shadow-lg">
					<p className="font-medium text-amber-700 mb-2">แถวที่มีปัญหา (แสดงสูงสุด 5 รายการ)</p>
					<ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
						{invalidRows.slice(0, 5).map((r) => (
							<li key={r.index}>แถว {r.index}: {r.reason}</li>
						))}
					</ul>
				</div>
			)}

			{validRequests.length > 0 && (
				<div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100/50 shadow-lg">
					<div className="flex items-center justify-between mb-4">
						<h3 className="text-lg font-semibold text-slate-800">พรีวิว (สูงสุด 10 รายการ)</h3>
						<button
							onClick={handleImport}
							disabled={importing}
							className={`px-4 py-2 rounded-xl text-white ${importing ? 'bg-purple-400' : 'bg-purple-600 hover:bg-purple-700'}`}
						>
							{importing ? 'กำลังนำเข้า...' : 'นำเข้าข้อมูล'}
						</button>
					</div>
					<div className="overflow-x-auto">
						<table className="min-w-full text-sm">
							<thead className="text-left text-slate-600">
								{table.getHeaderGroups().map((headerGroup) => (
									<tr key={headerGroup.id}>
										{headerGroup.headers.map((header) => (
											<th key={header.id} className="py-2 pr-4 select-none">
												<div
													onClick={header.column.getToggleSortingHandler()}
													className={header.column.getCanSort() ? 'cursor-pointer inline-flex items-center gap-1' : ''}
												>
													{flexRender(header.column.columnDef.header, header.getContext())}
													{header.column.getIsSorted() === 'asc' && <span>▲</span>}
													{header.column.getIsSorted() === 'desc' && <span>▼</span>}
												</div>
											</th>
										))}
									</tr>
								))}
							</thead>
							<tbody>
								{table.getRowModel().rows.map((row) => (
									<tr key={row.id} className="border-t border-slate-100">
										{row.getVisibleCells().map((cell) => (
											<td key={cell.id} className="py-2 pr-4">
												{cell.column.columnDef.cell
													? flexRender(cell.column.columnDef.cell, cell.getContext())
													: String(cell.getValue() ?? '')}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className="flex items-center justify-between mt-4">
						<div className="text-sm text-slate-600">
							หน้า {table.getState().pagination.pageIndex + 1} จาก {table.getPageCount() || 1}
						</div>
						<div className="flex items-center gap-2">
							<button
								onClick={() => table.previousPage()}
								disabled={!table.getCanPreviousPage()}
								className={`px-3 py-1 rounded-lg border ${table.getCanPreviousPage() ? 'border-slate-200 text-slate-700 hover:bg-slate-50' : 'border-slate-100 text-slate-400'}`}
							>
								ก่อนหน้า
							</button>
							<button
								onClick={() => table.nextPage()}
								disabled={!table.getCanNextPage()}
								className={`px-3 py-1 rounded-lg border ${table.getCanNextPage() ? 'border-slate-200 text-slate-700 hover:bg-slate-50' : 'border-slate-100 text-slate-400'}`}
							>
								ถัดไป
							</button>
							<select
								value={table.getState().pagination.pageSize}
								onChange={(e) => table.setPageSize(Number(e.target.value))}
								className="ml-2 px-2 py-1 rounded-lg border border-slate-200 text-sm"
							>
								{[10, 20, 50].map((size) => (
									<option key={size} value={size}>แสดง {size}</option>
								))}
							</select>
						</div>
					</div>

					{importing && (
						<div className="mt-4">
							<div className="w-full bg-slate-100 rounded-full h-2">
								<div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
							</div>
							<p className="text-sm text-slate-600 mt-2">ความคืบหน้า: {progress}%</p>
						</div>
					)}

					{results.length > 0 && !importing && (
						<p className="text-sm text-slate-700 mt-4">ผลลัพธ์การนำเข้า: สำเร็จ {results.filter(r => r.status === 'success').length} รายการ, ล้มเหลว {results.filter(r => r.status === 'failed').length} รายการ</p>
					)}
				</div>
			)}
		</div>
	)
}

export default Excel


