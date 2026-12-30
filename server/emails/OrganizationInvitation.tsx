import { Button, Heading, Section, Text } from 'react-email';
import EmailLayout from './EmailLayout.tsx';

interface OrganizationInvitationProps {
  organizationName: string;
  url: string;
  siteTitle: string;
  siteUrl: string;
}

function OrganizationInvitation ({ organizationName, url, siteTitle, siteUrl }: OrganizationInvitationProps) {
  return (
    <EmailLayout preview="You've been invited" siteTitle={siteTitle} siteUrl={siteUrl}>
      <Section className='mb-3'>
        <Heading as='h1' className='font-28 text-fg m-0 font-sans'>
          You&apos;ve been invited
        </Heading>
      </Section>
      <Text className='font-16 text-fg-2 mx-auto mt-0 mb-8 max-w-[380px] text-center font-sans'>
        You&apos;ve been invited to join {organizationName} on {siteTitle}. You can accept or decline this invitation through the link below.
      </Text>
      <Section className='mb-6 text-center'>
        <Button
          href={url}
          className='bg-fg font-16 text-fg-inverted inline-block rounded-lg px-7 py-4 text-center font-sans leading-6'
        >
          <span data-skip-in-text='true'>Open Invitation</span>
        </Button>
      </Section>
    </EmailLayout>
  );
}

OrganizationInvitation.PreviewProps = {
  organizationName: 'Organization Name',
  url: 'https://preview.site/invitation/invitation-id',
  siteTitle: 'Preview Site Title',
  siteUrl: 'https://preview.site'
};

OrganizationInvitation.getSubject = ({ organizationName }: OrganizationInvitationProps) => {
  return `You've been invited to join ${organizationName}`;
};

export default OrganizationInvitation;
