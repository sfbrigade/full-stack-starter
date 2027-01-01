import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Container, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { authClient, useAuthContext } from 'src/AuthContext';

function VerifyEmail () {
  const navigate = useNavigate();
  const authContext = useAuthContext();
  const { token } = useParams();
  const firedRef = useRef(false);
  const [error, setError] = useState();

  const onSubmitMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await authClient.verifyEmail({
        query: {
          token
        }
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      notifications.show({
        title: 'Verify your email address',
        message: 'Your email address has been verified.'
      });
      navigate(authContext.user ? '/account' : '/login');
    },
    onError: (error) => {
      if (error.code === 'INVALID_USER') {
        error.message = 'The currently logged in user cannot verify this email address. Please log out and try again.';
      } else if (error.code === 'INVALID_TOKEN') {
        error.message = 'This email verification link is no longer valid.';
      }
      setError(error);
    },
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    onSubmitMutation.mutateAsync();
  }, [onSubmitMutation]);

  return (
    <>
      <Head>
        <title>Verify your email address</title>
      </Head>
      <Container>
        <Title mb='md'>Verify your email address</Title>
        {!error && <p>Please wait while we verify your email address...</p>}
        {error && <p>{error.message}</p>}
      </Container>
    </>
  );
}

export default VerifyEmail;
