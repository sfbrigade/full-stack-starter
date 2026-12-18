import { Button, Heading, Section, Text } from 'react-email';
import EmailLayout from './EmailLayout.tsx';

interface VerifyEmailProps {
  url: string;
  siteTitle: string;
  siteUrl: string;
}

function VerifyEmail ({ url, siteTitle, siteUrl }: VerifyEmailProps) {
  return (
    <EmailLayout preview='Verify your email address' siteTitle={siteTitle} siteUrl={siteUrl}>
      <Section className='mb-3'>
        <Heading as='h1' className='font-28 text-fg m-0 font-sans'>
          Verify your email address
        </Heading>
      </Section>
      <Text className='font-16 text-fg-2 mx-auto mt-0 mb-8 max-w-[380px] text-center font-sans'>
        Someone has requested to verify your email address for an account on our site, and you
        can do this through the link below.
      </Text>
      <Section className='mb-6 text-center'>
        <Button
          href={url}
          className='bg-fg font-16 text-fg-inverted inline-block rounded-lg px-7 py-4 text-center font-sans leading-6'
        >
          <span data-skip-in-text='true'>Verify email address</span>
        </Button>
      </Section>

      <Text className='font-13 text-fg-3 mx-auto mt-8 mb-0 max-w-[400px] text-center font-sans'>
        If you didn&apos;t request this, please ignore this email.
        Your email address won&apos;t be verified until you access the link
        above.
      </Text>
    </EmailLayout>
  );
}

VerifyEmail.PreviewProps = {
  url: 'https://preview.site/verify-email/token',
  siteTitle: 'Preview Site Title',
  siteUrl: 'https://preview.site'
};

VerifyEmail.getSubject = () => {
  return 'Verify your email address';
};

export default VerifyEmail;
