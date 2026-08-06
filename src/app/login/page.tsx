"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormData) => {
    setError("");

    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid credentials");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50">
      <div className="absolute inset-0 bg-mesh-bg opacity-30 z-0" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10 bg-white/80 backdrop-blur-xl p-8 md:p-10 rounded-[32px] border border-white/60 shadow-2xl"
      >
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-brand-navy block mb-2">OnlyVAs</Link>
          <h1 className="text-2xl font-semibold text-brand-navy">Welcome back</h1>
          <p className="text-brand-navy/60 text-sm mt-2">Enter your details to access your account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm font-semibold text-center">
            {error}
          </div>
        )}

        <form className="space-y-4 mb-6" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="text-xs font-medium text-brand-navy/60 mb-1 block uppercase tracking-wider">Email</label>
            <input 
              type="email" 
              {...register("email")}
              placeholder="name@example.com"
              className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all placeholder:text-brand-navy/30 ${errors.email ? 'border-red-500' : 'border-brand-navy/10'}`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-brand-navy/60 uppercase tracking-wider">Password</label>
            </div>
            <input 
              type="password" 
              {...register("password")}
              placeholder="••••••••"
              className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all placeholder:text-brand-navy/30 ${errors.password ? 'border-red-500' : 'border-brand-navy/10'}`}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>
          
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full relative px-6 py-4 mt-2 text-white rounded-xl group overflow-hidden bg-brand-navy hover:bg-brand-navy/90 transition-colors disabled:opacity-70"
          >
            <span className="relative z-10 flex items-center justify-center gap-2 font-semibold">
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing In...</> : "Sign In"}
              {!isSubmitting && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </span>
          </button>
        </form>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-brand-navy/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white/80 px-2 text-brand-navy/50 font-semibold">Or continue with</span>
          </div>
        </div>

        <button 
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full mb-6 bg-white border border-brand-navy/10 hover:bg-slate-50 text-brand-navy font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google
        </button>

        <p className="text-center text-sm text-brand-navy/60">
          Don't have an account? <Link href="/register" className="text-brand-cyan hover:underline font-bold">Sign up</Link>
        </p>
        <p className="text-center text-sm text-brand-navy/60 mt-2">
          Forgot your password? <Link href="/forgot-password" className="text-brand-cyan hover:underline font-bold">Reset it</Link>
        </p>
      </motion.div>
    </div>
  );
}
