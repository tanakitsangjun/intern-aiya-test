function Loading(){
  return (
    <>
    <div className="fixed inset-0 bg-white/95 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="flex flex-col items-center gap-5">
        <div className="w-16 h-16 border-4 border-gray-200 border-t-purple-800 rounded-full animate-spin shadow-lg shadow-purple-500/30"></div>
        <p className="text-lg text-gray-700 font-medium animate-pulse font-sans">
          กำลังโหลด...
        </p>
      </div>
    </div>
    </>
  );
};

export default Loading;
