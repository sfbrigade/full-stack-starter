import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Box, Button, Container, Fieldset, Group, Stack, TextInput, Title } from '@mantine/core';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { authClient } from 'src/AuthContext';

function VerifyEmail () {
  const navigate = useNavigate();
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
    onSuccess: () => navigate('/login', { state: { flash: 'Your email address has been verified.' } }),
    onError: (error) => setError(error),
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
