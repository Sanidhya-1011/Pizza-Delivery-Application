import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { verifyEmail } from '../api';

export default function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      try {
        await verifyEmail(token);

        alert('Email verified successfully! Please login.');

        navigate('/login');
      } catch (error) {
        alert('Email already verified or link expired.');

        navigate('/login');
      }
    };

    verify();
  }, [token, navigate]);

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h2>Verifying Email...</h2>
    </div>
  );
}