import { useForm } from '@tanstack/react-form';
import type { AnyFieldApi } from '@tanstack/react-form'
import type { Datum } from '../../models/responses/products_res';
import {  useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CategoriesRes } from '../../models/responses/categories';
import type { ProductReq } from '../../models/requests/product_update_req';
import { CategoriesService } from '../../services/categories_api';
import { ProductsService } from '../../services/product_api';
// import { useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { useState, useEffect } from 'react';

function EditProductModal(props:{product:Datum,isOpen:boolean,onClose:() => void}){
    const queryClient = useQueryClient()
    const categoriesService = new CategoriesService();
    const productservice = new ProductsService();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>(props.product.image_url || '');
    const [isUploading, setIsUploading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    
    const {isPending, error, data} = useQuery<CategoriesRes>({ 
        queryKey: ['categories'], 
        queryFn: categoriesService.getAllCategories
    })

    // Lock background scroll when modal is open
    useEffect(() => {
        if (!props.isOpen) return
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = previousOverflow || ''
        }
    }, [props.isOpen])

    const updateProductMutation = useMutation({
        mutationFn:(updatedata:ProductReq) => productservice.updateProduct(updatedata),
        onSuccess:(data) => {
        queryClient.invalidateQueries({ queryKey: ['products'] })
        console.log('updating product:', data);
        setShowSuccess(true);
        // Auto close modal after 2 seconds
        setTimeout(() => {
            setShowSuccess(false);
            props.onClose();
        }, 2000);
        },
        onError: (error) => {
            console.error('Error updating product:', error);
          
        }
    });

    const uploadImageToAPI = async (file: File): Promise<string> => {
        setIsUploading(true);
        try {
            const reponse = await productservice.UploadFile(file)
            return reponse.data.filename;
        } catch (error) {
            console.error('Error uploading image:', error);
            throw new Error('ไม่สามารถอัปโหลดรูปได้');
        } finally {
            setIsUploading(false);
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // ตรวจสอบประเภทไฟล์
            if (!file.type.startsWith('image/')) {
                alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            // ตรวจสอบขนาดไฟล์ (5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('ขนาดไฟล์ต้องไม่เกิน 5MB');
                return;
            }
            setSelectedFile(file);
            
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeSelectedFile = () => {
        setSelectedFile(null);
        setImagePreview(props.product.image_url || '');
    };
    const form = useForm({
        defaultValues: {
          namep: props.product.namep,
          price: props.product.price,
          description:props.product.description,
          amount:props.product.amount,
          image_url:props.product.image_url,
          category_id:props.product.category_id
          
        },
        onSubmit: async ({ value }) => {
            try {
                let finalImageUrl = value.image_url;
              
                if (selectedFile) {
                    finalImageUrl = await uploadImageToAPI(selectedFile);
                    finalImageUrl = `https://csmsu.net:3443/cdn/proj65_badminton/${finalImageUrl}`
                }
                
                const updateData : ProductReq = {
                        id:props.product.product_id,
                        amount:value.amount,
                        description:value.description,
                        image_url: finalImageUrl,
                        namep:value.namep,
                        price:parseInt(value.price)
                }
                console.log(updateData)
                updateProductMutation.mutate(updateData)
                
            } catch (error) {
                console.error('Error in form submission:', error);
                alert('เกิดข้อผิดพลาดในการอัปโหลดรูป');
            }
        },
      })
    //   console.log(data)
      if (!props.isOpen) return null;
      if(error) return <div>Error</div>
      if(isPending) return <div>Loading...</div>
      
      return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">แก้ไขสินค้า</h2>
              <button onClick={props.onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                e.stopPropagation()
                form.handleSubmit()
              }}
              className="space-y-6 mt-6"
            >
              <div>
                <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    
                    <span>อัปเดตล่าสุดเมื่อ:</span>
                    <span className="font-medium text-gray-800">
                      {props.product.last_updated ? 
                        new Date(props.product.last_updated).toLocaleString('th-TH', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 
                        'ไม่ระบุ'
                      }
                    </span>
                  </div>
                </div>

                <form.Field
                  name="namep"
                  validators={{
                    onChange: ({ value }) =>
                      !value
                        ? 'A first name is required'
                        : value.length < 3
                          ? 'First name must be at least 3 characters'
                          : undefined,
                  }}
                  children={(field) => {
                    return (
                      <>
                        <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                          ชื่อสินค้า: *
                        </label>
                        <input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                            field.state.meta.isTouched && !field.state.meta.isValid
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-300 focus:border-purple-500'
                          }`}
                        />
                        <FieldInfo field={field} />
                      </>
                    )
                  }}
                />
              </div>
              <div>
                <form.Field
                  name="price"
                  validators={{
                    onChange: ({ value }) =>
                      !value || value === ''
                        ? 'กรุณากรอกราคาสินค้า'
                        : parseFloat(value) <= 0
                          ? 'ราคาต้องมากกว่า 0'
                          : undefined,
                  }}
                  children={(field) => (
                    <>
                      <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                        ราคา: *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">฿</span>
                        <input
                          id={field.name}
                          name={field.name}
                          type="number"
                          min="0"
                          step="0.01"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          className={`w-full pl-8 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                            field.state.meta.isTouched && !field.state.meta.isValid
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="0.00"
                        />
                      </div>
                      <FieldInfo field={field} />
                    </>
                  )}
                />
              </div>
              <div>
                <form.Field
                  name="description"
                  validators={{
                    onChange: ({ value }) =>
                      !value || value.trim() === ''
                        ? 'กรุณากรอกคำอธิบายสินค้า'
                        : value.trim().length < 10
                          ? 'คำอธิบายต้องมีอย่างน้อย 10 ตัวอักษร'
                          : undefined,
                  }}
                  children={(field) => (
                    <>
                      <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                        คำอธิบายสินค้า: *
                      </label>
                      <input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                          field.state.meta.isTouched && !field.state.meta.isValid
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:border-purple-500'
                        }`}
                      />
                      <FieldInfo field={field} />
                    </>
                  )}
                />
              </div>
              <div>
                <form.Field
                  name="category_id"
                  validators={{
                    onChange: ({ value }) =>
                      !value || value === 0
                        ? 'กรุณาเลือกประเภทสินค้า'
                        : undefined,
                  }}
                  children={(field) => (
                    <>
                      <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                        ประเภทสินค้า: *
                      </label>
                      <select
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white"
                      >
                        <option >เลือกประเภทสินค้า</option>
                        {data?.result?.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.namec}
                          </option>
                        ))}
                      </select>
                      <FieldInfo field={field} />
                    </>
                  )}
                />
              </div>
              <div>
                <form.Field
                  name="amount"
                  validators={{
                    onChange: ({ value }) =>
                      !value || value === 0
                        ? 'กรุณากรอกจำนวนสินค้า'
                        : value < 0
                          ? 'จำนวนสินค้าต้องไม่น้อยกว่า 0'
                          : undefined,
                  }}
                  children={(field) => (
                    <>
                      <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                        จำนวนสินค้า: *
                      </label>
                      <input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min="0"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(parseInt(e.target.value))}
                        className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                          field.state.meta.isTouched && !field.state.meta.isValid
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:border-purple-500'
                        }`}
                      />
                      <FieldInfo field={field} />
                    </>
                  )}
                />
              </div>
              
              {/* รูปภาพสินค้า */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  รูปภาพสินค้า:
                </label>
                
                {/* แสดงรูปปัจจุบัน */}
                {imagePreview && (
                  <div className="mb-3 relative">
                    <img 
                      src={imagePreview} 
                      alt="Product preview" 
                      className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                    />
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={removeSelectedFile}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
                
                {/* อัปโหลดไฟล์ใหม่ */}
                <div className="flex items-center space-x-3">
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <div className="flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-colors">
                      <Upload className="w-5 h-5 mr-2 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : 'เลือกไฟล์รูปภาพ'}
                      </span>
                    </div>
                  </label>
                  
                  {selectedFile && (
                    <div className="text-xs text-gray-500">
                      <p>ไฟล์: {selectedFile.name}</p>
                      <p>ขนาด: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  )}
                </div>
                
                {/* แสดงสถานะการอัปโหลด */}
                {isUploading && (
                  <div className="mt-2 flex items-center text-sm text-blue-600">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                    กำลังอัปโหลดรูป...
                  </div>
                )}
                
                <p className="text-xs text-gray-500 mt-1">
                  รองรับไฟล์ JPG, PNG, GIF ขนาดไม่เกิน 5MB
                </p>
              </div>
              
              <div className="flex space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={props.onClose}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  ยกเลิก
                </button>
                <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
                  {([canSubmit, isSubmitting]) => (
                    <button 
                      type="submit" 
                      disabled={!canSubmit || isSubmitting || isUploading} 
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                    >
                      {isSubmitting || isUploading ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>{isUploading ? 'กำลังอัปโหลดรูป...' : 'กำลังอัปเดตสินค้า...'}</span>
                        </div>
                      ) : (
                        'อัปเดตสินค้า'
                      )}
                    </button>
                  )}
                </form.Subscribe>
              </div>
            </form>
            {updateProductMutation.isPending && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
                <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                <span className="text-sm text-gray-700">กำลังอัปเดต...</span>
              </div>
            )}
            
            {showSuccess && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
                <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 border border-green-200">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">อัปเดตสินค้าสำเร็จ!</h3>
                    <p className="text-gray-600">ข้อมูลสินค้าถูกอัปเดตเรียบร้อยแล้ว</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
    )
} 

function FieldInfo({ field }: { field: AnyFieldApi }) {
    return (
      <>
        {field.state.meta.isTouched && !field.state.meta.isValid ? (
          <em>{field.state.meta.errors.join(',')}</em>
        ) : null}
        {field.state.meta.isValidating ? 'Validating...' : null}
      </>
    )
  }


export default EditProductModal
