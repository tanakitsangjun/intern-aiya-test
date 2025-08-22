
import { Shield, ArrowLeft, RefreshCw } from 'lucide-react';

export default function Error401Page() {
  const handleLoginRedirect = () => {
   
    window.location.href = '/';
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center border border-red-100">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-red-100 rounded-full p-4">
            <Shield className="w-12 h-12 text-red-500" />
          </div>
        </div>

        {/* Error Code */}
        <div className="mb-4">
          <h1 className="text-6xl font-bold text-red-500 mb-2">401</h1>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            ไม่ได้รับอนุญาต
          </h2>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <p className="text-gray-600 leading-relaxed">
            คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ
            หรือติดต่อผู้ดูแลระบบหากคิดว่าเป็นข้อผิดพลาด
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleLoginRedirect}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับไปหน้าเข้าสู่ระบบ
          </button>
          
          <button
            onClick={handleRefresh}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            รีเฟรชหน้า
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            รหัสข้อผิดพลาด: <span className="font-mono font-semibold">HTTP 401</span>
          </p>
          <p className="text-xs text-gray-400 mt-2">
            หากปัญหายังคงอยู่ กรุณาติดต่อทีมสนับสนุน
          </p>
        </div>
      </div>
    </div>
  );
}