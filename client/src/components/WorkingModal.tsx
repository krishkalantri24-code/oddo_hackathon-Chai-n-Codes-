import React, { useState } from 'react';
import { CloudArrowUpIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface WorkingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WorkingModal: React.FC<WorkingModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'upload' | 'scanning' | 'success'>('upload');

  const handleSubmit = () => {
    setStep('scanning');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onClose();
        setStep('upload');
      }, 2000);
    }, 3000);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(139, 69, 19, 0.2)',
        border: '1px solid #a0522d',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #808000, #6b8e23)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '16px 16px 0 0'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>Premium SmartScan</h2>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.25rem', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem' }}>
          {step === 'upload' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                border: '2px dashed #87a96b',
                borderRadius: '12px',
                padding: '3rem',
                backgroundColor: '#f5f5dc',
                marginBottom: '1.5rem'
              }}>
                <CloudArrowUpIcon style={{ height: '64px', width: '64px', color: '#8b4513', margin: '0 auto 1rem' }} />
                <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#8b4513', marginBottom: '8px' }}>
                  Drop your receipt here
                </h3>
                <p style={{ color: '#8b4513', marginBottom: '1.5rem' }}>
                  Our AI will automatically extract all the details
                </p>
                <button
                  onClick={handleSubmit}
                  style={{
                    background: 'linear-gradient(135deg, #808000, #6b8e23)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ height: '20px', width: '20px', marginRight: '8px' }}></div>
                  Take Photo or Browse
                </button>
              </div>
            </div>
          )}

          {step === 'scanning' && (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ position: 'relative', display: 'inline-flex' }}>
                <div style={{
                  borderRadius: '50%',
                  height: '64px',
                  width: '64px',
                  border: '4px solid #808000',
                  borderTopColor: 'transparent',
                  animation: 'spin 1s linear infinite'
                }}></div>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#8b4513', marginTop: '1.5rem', marginBottom: '8px' }}>
                SmartScanning your receipt...
              </h3>
              <p style={{ color: '#8b4513' }}>
                Our AI is reading and extracting all the details from your receipt
              </p>
            </div>
          )}

          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '64px',
                height: '64px',
                backgroundColor: '#87a96b',
                borderRadius: '50%',
                marginBottom: '1rem'
              }}>
                <CheckCircleIcon style={{ height: '32px', width: '32px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#8b4513', marginBottom: '8px' }}>
                Expense Submitted Successfully!
              </h3>
              <p style={{ color: '#8b4513' }}>
                Your expense has been submitted and is now pending approval
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkingModal;
