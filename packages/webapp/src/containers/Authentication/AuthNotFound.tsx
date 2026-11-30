import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { AuthFooterLink, AuthFooterLinks, AuthInsiderCard } from './_components';
import { FormattedMessage as T } from '@/components';
import { AuthInsider } from '@/containers/Authentication/AuthInsider';

/**
 * Shown in place of an authentication screen that is not available.
 */
export function AuthNotFound() {
  return (
    <AuthInsider>
      <AuthInsiderCard textAlign="center">
        <NotFoundCode>404</NotFoundCode>
        <NotFoundMessage>
          <T id="page_not_found" />
        </NotFoundMessage>
      </AuthInsiderCard>

      <AuthFooterLinks>
        <AuthFooterLink>
          <Link to="/auth/login">
            <T id="sign_in" />
          </Link>
        </AuthFooterLink>
      </AuthFooterLinks>
    </AuthInsider>
  );
}

const NotFoundCode = styled.h1`
  margin: 0 0 8px;
  font-size: 40px;
  font-weight: 600;
  letter-spacing: 0.04em;
`;

const NotFoundMessage = styled.p`
  margin: 0;
`;
