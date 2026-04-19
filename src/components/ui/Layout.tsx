import React, { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string | ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, footer, className }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-ink-dark/30 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />
          <div className="fixed inset-0 flex items-center justify-center p-4 z-[101] pointer-events-none">
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={cn(
                "w-full max-w-lg bg-pastel-surface rounded-[24px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.1)] pointer-events-auto border border-[#F0EDE8]",
                "flex flex-col max-h-[90vh]",
                className
              )}
            >
              <div className="flex items-center justify-between p-6 pb-4">
                <div className="font-display text-2xl text-ink-dark leading-tight">{title}</div>
                <button 
                  onClick={onClose}
                  className="p-2 text-ink-muted hover:text-pastel-red hover:bg-pastel-red/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6 pb-6 overflow-y-auto scrollbar-hide flex-1">
                {children}
              </div>
              {footer && (
                <div className="p-6 pt-4 border-t border-[#F0EDE8] flex justify-end gap-3 rounded-b-[24px] bg-[#FAF9F6]">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export function Button({ className, variant = 'primary', size = 'default', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost', size?: 'sm' | 'default' | 'icon' }) {
  const baseStyles = "inline-flex items-center justify-center rounded-[12px] font-semibold transition-all focus:outline-none disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-pastel-primary text-white hover:bg-[#5b6859] shadow-sm",
    secondary: "bg-pastel-bg border border-[#F0EDE8] text-ink-dark hover:bg-[#E9E5DE]",
    danger: "bg-pastel-red/20 text-[#B87A7A] hover:bg-pastel-red/30",
    ghost: "bg-transparent text-ink-muted hover:text-ink-dark hover:bg-pastel-bg"
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs tracking-wider uppercase",
    default: "px-5 py-2.5 text-sm",
    icon: "w-10 h-10"
  };
  return (
    <button className={cn(baseStyles, variants[variant], sizes[size], className)} {...props} />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input 
      className={cn(
        "w-full bg-pastel-bg border border-[#F0EDE8] rounded-[16px] px-4 py-2.5 text-sm text-ink-dark",
        "focus:outline-none focus:border-pastel-primary focus:ring-2 focus:ring-pastel-primary/10 transition-all",
        className
      )}
      {...props} 
    />
  );
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select 
      className={cn(
        "w-full bg-pastel-bg border border-[#F0EDE8] rounded-[16px] px-4 py-2.5 text-sm text-ink-dark",
        "focus:outline-none focus:border-pastel-primary focus:ring-2 focus:ring-pastel-primary/10 transition-all appearance-none",
        className
      )}
      {...props} 
    />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("bg-pastel-surface rounded-[20px] border border-[#F0EDE8] p-5 shadow-sm", className)} {...props} />
  );
}
