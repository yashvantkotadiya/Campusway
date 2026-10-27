import React from 'react';

export const LoadingSkeleton = ({ count = 3 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="card"
          style={{
            height: '130px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ width: '45%', height: '20px', backgroundColor: 'var(--color-surface-hover)', borderRadius: '4px' }} />
            <div style={{ width: '20%', height: '20px', backgroundColor: 'var(--color-surface-hover)', borderRadius: '4px' }} />
          </div>
          <div style={{ width: '30%', height: '16px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: '4px' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ width: '70px', height: '22px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: '12px' }} />
            <div style={{ width: '80px', height: '22px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: '12px' }} />
            <div style={{ width: '90px', height: '22px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: '12px' }} />
          </div>
        </div>
      ))}
    </div>
  );
};
