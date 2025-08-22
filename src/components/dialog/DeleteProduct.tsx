import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ProductsService } from '../../services/product_api'
import { useState } from 'react'

interface DeleteProductModalProps {
    productId: number
    productName: string
    isOpen: boolean
    onClose: () => void
}

function DeleteProductModal({ productId, productName, isOpen, onClose }: DeleteProductModalProps) {
    const queryClient = useQueryClient()
    const productsService = new ProductsService()
    const [showSuccess, setShowSuccess] = useState(false)

    const deleteMutation = useMutation({
        mutationFn: () => productsService.deleteProduct(productId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] })
            setShowSuccess(true)
            setTimeout(() => {
                setShowSuccess(false)
                onClose()
            }, 2000)
        }
    })

    const handleClose = () => {
        if (!deleteMutation.isPending && !showSuccess) {
            onClose()
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100">
                {/* Success State */}
                {showSuccess ? (
                    <div className="px-8 py-12 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-500">
                            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">ลบสำเร็จ!</h3>
                        <p className="text-gray-600">สินค้าได้ถูกลบออกจากระบบแล้ว</p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="px-8 py-6 border-b border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900">ยืนยันการลบสินค้า</h3>
                                    <p className="text-gray-500 text-sm">การดำเนินการนี้ไม่สามารถยกเลิกได้</p>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="px-8 py-6 space-y-4">
                            <p className="text-gray-700 leading-relaxed">
                                คุณแน่ใจหรือไม่ที่จะลบสินค้านี้ออกจากระบบ?
                            </p>
                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <p className="text-gray-600 text-sm mb-1">ชื่อสินค้า:</p>
                                <p className="text-gray-900 font-medium text-lg">{productName}</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="px-8 py-6 border-t border-gray-100 flex gap-3">
                            <button
                                onClick={handleClose}
                                className="flex-1 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 active:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={deleteMutation.isPending}
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={() => deleteMutation.mutate()}
                                className="flex-1 px-6 py-3 rounded-xl text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 active:from-red-700 active:to-red-800 font-medium transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending ? (
                                    <>
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        กำลังลบ...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        ลบสินค้า
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default DeleteProductModal