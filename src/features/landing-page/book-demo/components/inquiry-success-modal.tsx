import { CheckCircleIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { ease } from "@/features/landing-page/home/lib/motion";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";

type InquirySuccessModalProps = {
  open: boolean;
  email: string;
  onOpenChange: (open: boolean) => void;
};

export function InquirySuccessModal({
  open,
  email,
  onOpenChange,
}: InquirySuccessModalProps) {
  const address = email.trim();
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : 0.4;
  const item = {
    hidden: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration, ease },
    },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-navy/70"
        className="gap-0 overflow-hidden rounded-[20px] border-white/10 bg-white p-0 text-navy shadow-none duration-300 sm:max-w-[26rem]"
      >
        <motion.div
          className="px-6 pt-8 pb-7 sm:px-8"
          initial="hidden"
          animate={open ? "show" : "hidden"}
          variants={{
            hidden: {},
            show: {
              transition: {
                staggerChildren: reduceMotion ? 0 : 0.07,
                delayChildren: reduceMotion ? 0 : 0.08,
              },
            },
          }}
        >
          <motion.div
            variants={{
              hidden: reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72 },
              show: {
                opacity: 1,
                scale: 1,
                transition: { duration: reduceMotion ? 0 : 0.45, ease },
              },
            }}
            className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
          >
            <CheckCircleIcon className="size-6" />
          </motion.div>
          <motion.div variants={item}>
            <DialogTitle className="mt-5 text-center text-2xl font-normal tracking-[-0.03em] text-navy">
              Success!
            </DialogTitle>
          </motion.div>
          <motion.div variants={item}>
            <DialogDescription className="mt-2 text-center text-sm leading-relaxed text-muted-foreground">
              We've received your request. We'll send a calendar invitation to{" "}
              {address ? `${address}` : ""}.
            </DialogDescription>
          </motion.div>
          <motion.div
            variants={item}
            className="mt-8 flex flex-col items-center"
          >
            <Button
              type="button"
              variant="outline"
              className="h-9 cursor-pointer px-3.5 text-[13px] hover:bg-muted/50"
              onClick={() => onOpenChange(false)}
            >
              Done
            </Button>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
