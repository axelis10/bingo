import React from 'react';

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className = '', children, ...props }: DivProps) {
  return (
    <div className={`rounded-xl border ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardContent({ className = '', children, ...props }: DivProps) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}