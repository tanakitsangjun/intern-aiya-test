import React from 'react'
import type { Datum } from '../models/responses/products_res'
import { Edit3, Trash2 } from 'lucide-react'

interface ProductsTableProps {
    products: Datum[]
    onEdit: (product: Datum) => void
    onDelete: (product: Datum) => void
}

function ProductsTable(props: ProductsTableProps): React.ReactElement {
    const { products, onEdit, onDelete } = props
    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-purple-100/50 shadow-lg overflow-x-auto">
            <table className="min-w-full text-sm">
                <thead className="text-left text-slate-600">
                    <tr>
                        <th className="py-2 pr-4">รูปภาพ</th>
                        <th className="py-2 pr-4">ชื่อสินค้า</th>
                        <th className="py-2 pr-4">ประเภท (ID)</th>
                        <th className="py-2 pr-4">ราคา</th>
                        <th className="py-2 pr-4">สต็อก</th>
                        <th className="py-2 pr-4">การจัดการ</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id} className="border-t border-slate-100">
                            <td className="py-2 pr-4">
                                <img
                                    src={product.image_url || '/placeholder.jpg'}
                                    alt={product.namep}
                                    className="w-14 h-14 object-contain rounded-md bg-white"
                                />
                            </td>
                            <td className="py-2 pr-4 font-medium text-slate-800">{product.namep}</td>
                            <td className="py-2 pr-4">{product.namec}</td>
                            <td className="py-2 pr-4">฿{product.price}</td>
                            <td className="py-2 pr-4">{product.amount}</td>
                            <td className="py-2 pr-4">
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => onEdit(product)}
                                        className="px-2 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => onDelete(product)}
                                        className="px-2 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {products.length === 0 && (
                <div className="text-center text-gray-500 py-8">ไม่พบสินค้า</div>
            )}
        </div>
    )
}

export default ProductsTable


