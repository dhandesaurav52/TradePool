interface DisclaimerProps {
  className?: string;
  variant?: 'default' | 'footer' | 'header';
}

export default function Disclaimer({ className = '', variant = 'default' }: DisclaimerProps) {
  const styles = {
    default: "bg-red-50 text-red-700 border border-red-100 rounded-lg p-4 text-sm font-medium",
    footer: "text-text-muted max-w-2xl mx-auto leading-relaxed",
    header: "bg-accent py-1.5 text-center text-[10px] md:text-xs font-black text-primary uppercase tracking-[0.2em] shadow-inner"
  };

  const text = "Tradepool Academy provides trading education only. We do not provide investment advice or manage funds.";

  return (
    <div className={`${styles[variant]} ${className}`}>
      {variant === 'footer' ? (
        <span>Disclaimer: {text}</span>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
}
