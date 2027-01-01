import { Button, Card, Container, Fieldset, Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';
import { Link, useNavigate, useParams } from 'react-router';

import { authClient, useAuthContext } from 'src/AuthContext';
import RegistrationForm from 'src/RegistrationForm';
import { useStaticContext } from 'src/StaticContext';

function Invitation () {
  const navigate = useNavigate();
  const { invitationId } = useParams();
  const { user } = useAuthContext();
  const { env } = useStaticContext();

  const { data, error } = useQuery({
    queryKey: ['invitations', invitationId],
    queryFn: async () => {
      const { data, error } = await authClient.organization.getInvitation({
        query: {
          id: invitationId
        }
      });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    retry: false
  });

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await authClient.signUp.email(values);
      if (error) {
        throw error;
      }
      return data;
    }
  });

  const onAcceptMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await authClient.organization.acceptInvitation({ invitationId });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: async ({ invitation }) => {
      const { organizationId } = invitation;
      const { data } = await authClient.organization.setActive({ organizationId });
      notifications.show({
        title: 'Invitation accepted!',
        message: `You are now a member of ${data?.name}.`
      });
      navigate('/');
    },
  });

  const onDeclineMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await authClient.organization.rejectInvitation({ invitationId });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      notifications.show({
        title: 'Invitation declined',
        message: 'You have declined the invitation.'
      });
      navigate('/');
    }
  });

  return (
    <>
      <Head>
        <title>You&apos;re invited</title>
      </Head>
      <Container>
        {!user && (
          <Card withBorder maw='500px' mx='auto'>
            <Card.Section inheritPadding withBorder py='sm'>
              <Title order={3} ta='center'>You&apos;re invited</Title>
            </Card.Section>
            <Card.Section inheritPadding withBorder py='sm'>
              <Stack>
                <Text>Register below or <Link to={`/login?from=/invitations/${invitationId}`}>log in</Link> to an account to view this invitation. <b>Important:</b> You must use the same email address that you received the invitation with.</Text>
                <RegistrationForm onSubmitMutation={onSubmitMutation} />
              </Stack>
            </Card.Section>
          </Card>
        )}
        {user && !error && (
          <Card withBorder maw='500px' mx='auto'>
            <Card.Section inheritPadding withBorder py='sm'>
              <Title order={3} ta='center'>You&apos;re invited</Title>
            </Card.Section>
            <Card.Section inheritPadding withBorder py='sm'>
              <Stack>
                <Text>You&apos;ve been invited to join <b>{data?.organizationName}</b> on <b>{env.VITE_SITE_TITLE}</b>.</Text>
                <form>
                  <Fieldset variant='unstyled' disabled={onAcceptMutation.isLoading || onDeclineMutation.isLoading}>
                    <Group>
                      <Button type='button' onClick={onAcceptMutation.mutateAsync}>Accept</Button>
                      <Button type='button' variant='light' onClick={onDeclineMutation.mutateAsync}>Decline</Button>
                    </Group>
                  </Fieldset>
                </form>
              </Stack>
            </Card.Section>
          </Card>
        )}
        {user && error && (
          <Card withBorder maw='500px' mx='auto'>
            <Card.Section inheritPadding withBorder py='sm'>
              <Title order={3} ta='center'>{error.message}</Title>
            </Card.Section>
            <Card.Section inheritPadding withBorder py='sm'>
              <Text><b>Important:</b> Invitations can only be accepted by accounts registered to the same email address.</Text>
            </Card.Section>
          </Card>
        )}
      </Container>
    </>
  );
}

export default Invitation;
