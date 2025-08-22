import { useState } from 'react'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useForm, type AnyFieldApi } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
// import { AnyFieldApi } from '@tanstack/react-form/dist/types'
import AuthService from '../services/auth'
function Loginpage(){
	const authService = new AuthService()
	const [showPassword, setShowPassword] = useState(false)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const navigate = useNavigate()
	const login = useMutation({
		mutationFn: async (variables: { email: string; password: string }) => {
			return authService.login(variables.email, variables.password)
		},
		onSuccess:(data)=>{
			if (data.success && data.token) {
				localStorage.setItem('token', data.token)
				navigate({ to: '/home' })
			} else {
				setErrorMessage(data.error || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
			}
		},
		onError:(error: unknown) =>{
			console.log(error);
			// Handle different error types from backend
			const axiosError = error as { response?: { data?: { error?: string }, status?: number } };
			if (axiosError.response?.data?.error) {
				setErrorMessage(axiosError.response.data.error)
			} else if (axiosError.response?.status === 400) {
				setErrorMessage('ไม่พบผู้ใช้ที่มีอีเมลนี้')
			} else if (axiosError.response?.status === 401) {
				setErrorMessage('รหัสผ่านไม่ถูกต้อง')
			} else if (axiosError.response?.status === 500) {
				setErrorMessage('เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง')
			} else {
				setErrorMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง')
			}
		}
	})

    const form = useForm({
        defaultValues:{
            email:'',
            password:'',
        },
        onSubmit: async ({ value }) =>{
            setErrorMessage(null)
            login.mutate(value)
        }
    })

    // console.log(form);
    

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 flex items-center justify-center p-4">
			<div className="w-full max-w-md">
				<div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-purple-100/50 overflow-hidden">
					<div className="px-8 pt-8 pb-4 text-center">
						<div className="mx-auto mb-4 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-lg">
							<span className="text-xl font-extrabold tracking-widest">YX</span>
						</div>
						<h1 className="text-2xl font-bold text-slate-800">Yonex Backoffice</h1>
						<p className="mt-1 text-slate-500 text-sm">ลงชื่อเข้าใช้เพื่อจัดการระบบหลังบ้าน</p>
					</div>

					<form
						onSubmit={(e) => {
							e.preventDefault()
							e.stopPropagation()
							form.handleSubmit()
						}}
						className="px-8 pb-8 space-y-4"
					>
						{errorMessage && (
							<div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-sm">
								{errorMessage}
							</div>
						)}
						<div>
							<label className="block text-sm font-medium text-slate-700 mb-1">อีเมล</label>
							<div className="relative">
								<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
									<Mail className="w-4 h-4" />
								</div>
								<form.Field
									name="email"
									validators={{
										onChange: ({ value }) => {
											if (!value) return 'กรุณากรอกอีเมล'
											const re = /[^@\s]+@[^@\s]+\.[^@\s]+/
											return re.test(value) ? undefined : 'รูปแบบอีเมลไม่ถูกต้อง'
										},
									}}
									children={(field) => (
										<>
											<input
												id={field.name}
												name={field.name}
												type="email"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => {
													field.handleChange(e.target.value)
													if (errorMessage) setErrorMessage(null)
												}}
												placeholder="you@company.com"
												className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
												autoComplete="email"
											/>
											<FieldInfo field={field} />
										</>
									)}
								/>
							</div>
						</div>
						<div>
							<label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
							<div className="relative">
								<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
									<Lock className="w-4 h-4" />
								</div>
								<form.Field
									name="password"
									validators={{
										onChange: ({ value }) => {
											if (!value) return 'กรุณากรอกรหัสผ่าน'
											return value.length < 6 ? 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' : undefined
										},
									}}
									children={(field) => (
										<>
											<input
												id={field.name}
												name={field.name}
												type={showPassword ? 'text' : 'password'}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(e) => {
													field.handleChange(e.target.value)
													if (errorMessage) setErrorMessage(null)
												}}
												placeholder="••••••••"
												className="w-full pl-10 pr-10 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
												autoComplete="current-password"
											/>
											<button
												type="button"
												className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
												onClick={() => setShowPassword((v) => !v)}
												aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
											>
												{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
											</button>
											<FieldInfo field={field} />
										</>
									)}
								/>
							</div>
						</div>

						<div className="flex items-center justify-between">
							<label className="inline-flex items-center gap-2 text-sm text-slate-600">
								<input type="checkbox" className="rounded border-slate-300 text-purple-600 focus:ring-purple-500" />
								<span>จดจำฉันไว้</span>
							</label>
							<a href="#" className="text-sm text-purple-700 hover:text-purple-800">ลืมรหัสผ่าน?</a>
						</div>
						<form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
							{([canSubmit, isSubmitting]) => (
								<button
									type="submit"
									disabled={!canSubmit || isSubmitting || login.isPending}
									className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-lg hover:from-purple-700 hover:to-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed relative"
								>
									{login.isPending ? (
										<>
											<div className="absolute inset-0 flex items-center justify-center">
												<div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
											</div>
											<span className="opacity-0">กำลังเข้าสู่ระบบ...</span>
										</>
									) : isSubmitting ? (
										'กำลังตรวจสอบข้อมูล...'
									) : (
										'เข้าสู่ระบบ'
									)}
								</button>
							)}
						</form.Subscribe>

						<div className="text-center mt-4 text-xs text-slate-500">© {new Date().getFullYear()} Yonex Backoffice</div>
					</form>
				</div>
			</div>
		</div>
	);
}

function FieldInfo({ field }: { field: AnyFieldApi }) {
	return (
		<>
			{field.state.meta.isTouched && !field.state.meta.isValid ? (
				<em className="text-red-600 text-xs mt-1 inline-block">{field.state.meta.errors.join(',')}</em>
			) : null}
			{field.state.meta.isValidating ? <span className="text-xs text-slate-400">Validating...</span> : null}
		</>
	)
}

export default Loginpage