import { useForm } from '@tanstack/react-form';
import type { AnyFieldApi } from '@tanstack/react-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CategoriesRes } from '../../models/responses/categories';
import { CategoriesService } from '../../services/categories_api';
import { ProductsService } from '../../services/product_api';
import type { CreateProductReq } from '../../models/requests/product_create_req';
import { useState, useEffect } from 'react';
import { Upload, X, AlertCircle, Loader2 } from 'lucide-react';

interface CreateProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function CreateProductModal({ isOpen, onClose }: CreateProductModalProps) {
    const queryClient = useQueryClient();
  const categoriesService = new CategoriesService();
  const productsService = new ProductsService();
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  
  const { isPending: categoriesLoading, error: categoriesError, data: categoriesData } = useQuery<CategoriesRes>({ 
    queryKey: ['categories'], 
    queryFn: categoriesService.getAllCategories
  });

  // TODO: เพิ่ม API สำหรับอัปโหลดรูป
  const uploadImageToAPI = async (file: File): Promise<string> => {
    // จำลองการอัปโหลด - เปลี่ยนเป็น API จริงเมื่อพร้อม
    setIsUploading(true);
    try {
      const reponse = await productsService.UploadFile(file)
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
      if (!file.type.startsWith('image/')) {
        alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('ขนาดไฟล์ต้องไม่เกิน 5MB');
        return;
      }
      
      setSelectedFile(file);
      setImageError(null);
      
      // แสดง preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setImagePreview('');
  };
 
  const createProductMutation = useMutation({
    mutationFn: (newProduct: CreateProductReq) => 
      productsService.createProduct(newProduct),
    onSuccess: (data) => {
      console.log('Product created successfully:', data);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowSuccess(true);
      // Auto close modal after 2 seconds
      setTimeout(() => {
        setShowSuccess(false);
        // Reset form state
        form.reset();
        setSelectedFile(null);
        setImagePreview('');
        setImageError(null);
        onClose();
      }, 2000);
    },
    onError: (error) => {
      console.error('Error creating product:', error);
    }
  });

  const form = useForm({
    defaultValues: {
        namep: '',
        price: 0,
        description: '',
        amount: 0,
        image_url: '',
        category_id: 0,
    },
    onSubmit: async ({ value }) => {
      try {
        if (!selectedFile) {
          setImageError('กรุณาเลือกรูปภาพสินค้า');
          return;
        }

        let finalImageUrl = value.image_url;
        
        // ถ้ามีไฟล์ใหม่ ให้อัปโหลดก่อน
        if (selectedFile) {
          finalImageUrl = await uploadImageToAPI(selectedFile);
          finalImageUrl = `https://csmsu.net:3443/cdn/proj65_badminton/${finalImageUrl}`

        }
        
        const productData: CreateProductReq = {
          namep: value.namep,
          category_id: value.category_id,
          description: value.description,
          price: value.price,
          image_url: finalImageUrl,
        };
        
        console.log('Creating product:', productData);
        
        // เรียก mutation
        createProductMutation.mutate(productData);
      } catch (error) {
        console.error('Error in form submission:', error);
        alert('เกิดข้อผิดพลาดในการอัปโหลดรูป');
      }
    },
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow || ''
    }
  }, [])

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">เพิ่มสินค้าใหม่</h2>
              <p className="text-gray-600 mt-1">กรอกข้อมูลสินค้าใหม่</p>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {showSuccess && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 border border-green-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">เพิ่มสินค้าสำเร็จ!</h3>
                <p className="text-gray-600">สินค้าของคุณถูกเพิ่มเข้าสู่ระบบเรียบร้อยแล้ว</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Form */}
        <div className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
            className="space-y-6"
          >
            {/* Product Name */}
            <form.Field
              name="namep"
              validators={{
                onChange: ({ value }) =>
                  !value
                    ? 'ชื่อสินค้าจำเป็นต้องกรอก'
                    : value.length < 3
                      ? 'ชื่อสินค้าต้องมีอย่างน้อย 3 ตัวอักษร'
                      : undefined,
                onSubmit: ({ value }) =>
                  !value
                    ? 'ชื่อสินค้าจำเป็นต้องกรอก'
                    : value.length < 3
                      ? 'ชื่อสินค้าต้องมีอย่างน้อย 3 ตัวอักษร'
                      : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                    ชื่อสินค้า *
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all ${
                      field.state.meta.isTouched && field.state.meta.errors?.length 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                        : 'border-gray-300'
                    }`}
                    placeholder="กรอกชื่อสินค้า"
                  />
                  <FieldInfo field={field} />
                </div>
              )}
            </form.Field>

            {/* Category */}
            <form.Field
              name="category_id"
              validators={{
                onChange: ({ value }) =>
                  !value || value === 0
                    ? 'กรุณาเลือกประเภทสินค้า'
                    : undefined,
                onSubmit: ({ value }) =>
                  !value || value === 0
                    ? 'กรุณาเลือกประเภทสินค้า'
                    : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                    ประเภทสินค้า *
                  </label>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white ${
                      field.state.meta.isTouched && field.state.meta.errors?.length 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                        : 'border-gray-300'
                    }`}
                    disabled={categoriesLoading}
                  >
                    <option value={0}>เลือกประเภทสินค้า</option>
                    {categoriesData?.result?.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.namec}
                      </option>
                    ))}
                  </select>
                  
                  {/* Debug Information */}
                  {categoriesLoading && <p className="text-blue-500 text-sm mt-1">กำลังโหลดประเภทสินค้า...</p>}
                  {categoriesError && (
                    <p className="text-red-500 text-sm mt-1">
                      เกิดข้อผิดพลาดในการโหลดประเภทสินค้า: {categoriesError.message}
                    </p>
                  )}
                  {!categoriesLoading && !categoriesError && (!categoriesData?.result || categoriesData.result.length === 0) && (
                    <p className="text-amber-500 text-sm mt-1">
                      ไม่พบประเภทสินค้า (อาจต้องสร้างประเภทสินค้าก่อน)
                    </p>
                  )}
                 
                  
                  <FieldInfo field={field} />
                </div>
              )}
            </form.Field>

            {/* Description */}
            <form.Field
              name="description"
              validators={{
                onChange: ({ value }) =>
                  !value
                    ? 'คำอธิบายสินค้าจำเป็นต้องกรอก'
                    : value.length < 10
                      ? 'คำอธิบายสินค้าต้องมีอย่างน้อย 10 ตัวอักษร'
                      : undefined,
                onSubmit: ({ value }) =>
                  !value
                    ? 'คำอธิบายสินค้าจำเป็นต้องกรอก'
                    : value.length < 10
                      ? 'คำอธิบายสินค้าต้องมีอย่างน้อย 10 ตัวอักษร'
                      : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                    คำอธิบายสินค้า *
                  </label>
                  <textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    rows={4}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none ${
                      field.state.meta.isTouched && field.state.meta.errors?.length 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                        : 'border-gray-300'
                    }`}
                    placeholder="กรอกคำอธิบายสินค้า"
                  />
                  <FieldInfo field={field} />
                </div>
              )}
            </form.Field>

            {/* Price and Stock Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Price */}
              <form.Field
                name="price"
                validators={{
                  onChange: ({ value }) =>
                    !value || value <= 0
                      ? 'ราคาต้องมากกว่า 0'
                      : undefined,
                  onSubmit: ({ value }) =>
                    !value || value <= 0
                      ? 'ราคาต้องมากกว่า 0'
                      : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                      ราคา *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">฿</span>
                      <input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min="0"
                        step="0.01"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(Number(e.target.value))}
                        className={`w-full pl-8 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all ${
                          field.state.meta.isTouched && field.state.meta.errors?.length 
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                            : 'border-gray-300'
                        }`}
                        placeholder="0.00"
                      />
                    </div>
                    <FieldInfo field={field} />
                  </div>
                )}
              </form.Field>

              {/* Stock Amount */}
              <form.Field
                name="amount"
                validators={{
                  onChange: ({ value }) =>
                    value < 0
                      ? 'จำนวนสินค้าไม่สามารถติดลบได้'
                      : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
                      จำนวนสินค้า
                    </label>
                    <input
                      id={field.name}
                      name={field.name}
                      type="number"
                      min="0"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(Number(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                      placeholder="0"
                    />
                    <FieldInfo field={field} />
                  </div>
                )}
              </form.Field>
            </div>

            {/* รูปภาพสินค้า */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                รูปภาพสินค้า:
              </label>
              
              {/* แสดงรูปที่เลือก */}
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

            {/* Display image error */}
            {imageError && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {imageError}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                ยกเลิก
              </button>
             <button
                type="submit"
                disabled={createProductMutation.isPending || isUploading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {createProductMutation.isPending || isUploading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{isUploading ? 'กำลังอัปโหลดรูป...' : 'กำลังเพิ่มสินค้า...'}</span>
                  </div>
                ) : (
                  'เพิ่มสินค้า'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// FieldInfo component (เหมือนกับ EditProduct)
function FieldInfo({ field }: { field: AnyFieldApi }) {
  return (
    <>
      {field.state.meta.isTouched && field.state.meta.errors?.length ? (
        <p className="text-red-500 text-sm mt-2 flex items-center">
          <AlertCircle className="w-4 h-4 mr-1" />
          {field.state.meta.errors.join(', ')}
        </p>
      ) : null}
      {field.state.meta.isValidating ? (
        <p className="text-blue-500 text-sm mt-2 flex items-center">
          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
          กำลังตรวจสอบ...
        </p>
      ) : null}
    </>
  );
}

export default CreateProductModal;