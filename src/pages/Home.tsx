import Sidebar from '../components/Sidebar'
import Header from '../components/Header';
import Products from '../pages/Products';
import { useState, useEffect } from 'react';
import Excel from './Execel';
import { AlertTriangle } from 'lucide-react';
import AuthService from '../services/auth';
import { useNavigate } from '@tanstack/react-router';
function Homepage(){
    const [activeTab, setActiveTab] = useState('products');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const navigate = useNavigate();
    const authService = new AuthService();
    
    const handleLogout = () => {  
        authService.logout()
        navigate({ to: '/' })
    }
    
    const openLogoutConfirm = () => {
        setShowLogoutConfirm(true);
    }
    
    const closeLogoutConfirm = () => {
        setShowLogoutConfirm(false);
    }
    
    // Lock background scroll when dialog is open
    useEffect(() => {
        if (showLogoutConfirm) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        
        return () => {
            document.body.style.overflow = '';
        };
    }, [showLogoutConfirm]);
    return (
         <>
          <div className='min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50'>
        <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        />
        <div className={`${sidebarOpen ? 'ml-72' : 'ml-20'} transition-all duration-300`}>
          <Header
            activeTab={activeTab}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            onLogoutClick={openLogoutConfirm}
          />
          {activeTab == 'products' && (
            <Products/>
          )}
          
          {activeTab == 'excel' && (
            <Excel />
          )}
        </div>
        
        {/* Logout Confirmation Dialog */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">ยืนยันการออกจากระบบ</h3>
                  <p className="text-sm text-gray-600">คุณต้องการออกจากระบบหรือไม่?</p>
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={closeLogoutConfirm}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    closeLogoutConfirm();
                    handleLogout();
                  }}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 transition-all font-medium shadow-lg hover:shadow-xl"
                >
                  ออกจากระบบ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

         </>
    );
}

export default Homepage