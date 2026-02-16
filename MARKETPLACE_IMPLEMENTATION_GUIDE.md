# 🛒 Marketplace Implementation Guide

## 📋 Overview

This guide maps the new marketplace/provider platform requirements to the existing Nestar codebase structure, following established Apollo Client patterns and component architecture.

---

## 🏗️ **Architecture Mapping**

### **Current Structure → New Features**

```
Current: Real Estate Platform
  ├── Properties (listings)
  ├── Agents (real estate agents)
  └── Community (articles)

New: Marketplace Platform
  ├── Providers (service providers)
  ├── Buyers (customers)
  ├── Categories (service categories)
  └── Quotes/Consultations (booking system)
```

---

## 📁 **File Structure for New Features**

### **Pages to Create/Update**

```
pages/
├── login.tsx                    # NEW - Login page
├── signup.tsx                   # NEW - Signup page
├── marketplace/
│   └── index.tsx               # NEW - Marketplace with filters
├── provider/
│   └── [id].tsx                 # NEW - Provider detail page
└── providers/
    └── index.tsx                # NEW - All providers page
```

### **Components to Create**

```
libs/components/
├── marketplace/
│   ├── ProviderCard.tsx          # Provider card component
│   ├── FilterSidebar.tsx        # Filter sidebar
│   ├── CategoryFilter.tsx       # Category selection
│   └── Pagination.tsx           # Pagination component
├── provider/
│   ├── ProviderHeader.tsx       # Provider header with CTA buttons
│   ├── PortfolioSection.tsx     # Portfolio/case studies
│   ├── ContactSection.tsx        # Contact information
│   └── RecommendedProviders.tsx # Similar providers
└── auth/
    ├── LoginForm.tsx            # Login form component
    └── SignupForm.tsx           # Signup form component
```

### **GraphQL Operations to Add**

```
apollo/user/
├── query.ts                     # ADD new queries
│   ├── GET_PROVIDERS
│   ├── GET_PROVIDER
│   ├── GET_PROVIDER_PORTFOLIO
│   ├── GET_PROVIDER_CONTACT
│   └── GET_RECOMMENDED_PROVIDERS
└── mutation.ts                  # ADD new mutations
    ├── GOOGLE_LOGIN
    ├── REQUEST_QUOTE
    └── BOOK_CONSULTATION
```

---

## 🔐 **Authentication Implementation**

### **1. Update `libs/auth/index.ts`**

Add new authentication functions following existing patterns:

```typescript
// Add to libs/auth/index.ts

export const logInWithEmail = async (
  email: string, 
  password: string
): Promise<void> => {
  try {
    const { jwtToken } = await requestJwtToken({ email, password });
    if (jwtToken) {
      updateStorage({ jwtToken });
      updateUserInfo(jwtToken);
    }
  } catch (err) {
    console.warn('login err', err);
    logOut();
    throw new Error('Login Err');
  }
};

const requestJwtToken = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<{ jwtToken: string }> => {
  const apolloClient = await initializeApollo();
  
  try {
    const result = await apolloClient.mutate({
      mutation: LOGIN,
      variables: { email, password },
      fetchPolicy: 'network-only',
    });
    
    const { accessToken } = result?.data?.logIn;
    return { jwtToken: accessToken };
  } catch (err: any) {
    // Error handling...
    throw new Error('token error');
  }
};

export const googleLogIn = async (token: string): Promise<void> => {
  try {
    const apolloClient = await initializeApollo();
    const result = await apolloClient.mutate({
      mutation: GOOGLE_LOGIN,
      variables: { token },
      fetchPolicy: 'network-only',
    });
    
    const { accessToken } = result?.data?.googleLogIn;
    if (accessToken) {
      updateStorage({ accessToken });
      updateUserInfo(accessToken);
    }
  } catch (err) {
    throw new Error('Google login failed');
  }
};

export const signUpNew = async (input: SignUpInput): Promise<void> => {
  try {
    const apolloClient = await initializeApollo();
    const result = await apolloClient.mutate({
      mutation: SIGNUP,
      variables: { input },
      fetchPolicy: 'network-only',
    });
    
    const { accessToken } = result?.data?.signUp;
    if (accessToken) {
      updateStorage({ accessToken });
      updateUserInfo(accessToken);
    }
  } catch (err) {
    throw new Error('Signup failed');
  }
};

// Helper functions
export const isLoggedIn = (): boolean => {
  return !!getJwtToken();
};

export const getCurrentUser = (): CustomJwtPayload | null => {
  const token = getJwtToken();
  if (!token) return null;
  return decodeJWT<CustomJwtPayload>(token);
};
```

---

## 📝 **GraphQL Operations**

### **Add to `apollo/user/mutation.ts`**

```typescript
// Add these mutations

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    logIn(email: $email, password: $password) {
      _id
      memberNick
      memberType
      memberStatus
      memberImage
      memberPhone
      memberAddress
      memberDesc
      accessToken
    }
  }
`;

export const GOOGLE_LOGIN = gql`
  mutation GoogleLogin($token: String!) {
    googleLogIn(token: $token) {
      _id
      memberNick
      memberType
      memberStatus
      memberImage
      accessToken
    }
  }
`;

export const SIGNUP = gql`
  mutation Signup($input: SignUpInput!) {
    signUp(input: $input) {
      _id
      memberNick
      memberType
      memberStatus
      memberImage
      accessToken
    }
  }
`;

export const REQUEST_QUOTE = gql`
  mutation RequestQuote($input: QuoteRequestInput!) {
    requestQuote(input: $input) {
      _id
      providerId
      buyerId
      status
      message
      createdAt
    }
  }
`;

export const BOOK_CONSULTATION = gql`
  mutation BookConsultation($input: ConsultationInput!) {
    bookConsultation(input: $input) {
      _id
      providerId
      buyerId
      scheduledAt
      status
    }
  }
`;
```

### **Add to `apollo/user/query.ts`**

```typescript
// Add these queries

export const GET_PROVIDERS = gql`
  query GetProviders($input: ProviderSearchInput!) {
    getProviders(input: $input) {
      _id
      categoryId
      subCategory
      serviceTitle
      name
      description
      bio
      avatar
      badges
      rating
      reviewsCount
      projectsCompleted
      responseTime
      startingRate
      location
      city
      flag
      expertise
      caseStudies {
        title
        metricLabel
        metricValue
        image
      }
      color
    }
  }
`;

export const GET_PROVIDER = gql`
  query GetProvider($id: String!) {
    getProvider(id: $id) {
      _id
      categoryId
      subCategory
      serviceTitle
      name
      description
      bio
      avatar
      badges
      rating
      reviewsCount
      projectsCompleted
      responseTime
      startingRate
      location
      city
      flag
      expertise
      caseStudies {
        title
        metricLabel
        metricValue
        image
      }
      establishmentYear
      teamSize
      industries
      minProjectSize
    }
  }
`;

export const GET_PROVIDER_PORTFOLIO = gql`
  query GetProviderPortfolio($providerId: String!) {
    getProviderPortfolio(providerId: $providerId) {
      _id
      title
      description
      images
      metrics {
        label
        value
      }
      clientName
      completedAt
    }
  }
`;

export const GET_PROVIDER_CONTACT = gql`
  query GetProviderContact($providerId: String!) {
    getProviderContact(providerId: $providerId) {
      email
      phone
      website
      socialLinks {
        linkedin
        twitter
        github
      }
    }
  }
`;

export const GET_RECOMMENDED_PROVIDERS = gql`
  query GetRecommendedProviders($providerId: String!, $categoryId: String!) {
    getRecommendedProviders(providerId: $providerId, categoryId: $categoryId) {
      _id
      name
      serviceTitle
      rating
      startingRate
      avatar
      badges
      location
      city
    }
  }
`;
```

---

## 🎨 **Component Implementation Patterns**

### **1. Login Page (`pages/login.tsx`)**

Following existing `pages/account/join.tsx` pattern:

```typescript
import React, { useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { Button, Stack } from '@mui/material';
import { logInWithEmail, googleLogIn } from '../../libs/auth';
import { useMutation } from '@apollo/client';
import { LOGIN, GOOGLE_LOGIN } from '../../apollo/user/mutation';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';

const Login: NextPage = () => {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'provider'>('buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await logInWithEmail(email, password);
      router.push('/');
    } catch (err) {
      // Handle error
    }
  };

  const handleGoogleLogin = async () => {
    try {
      // Get Google token from OAuth
      const token = await getGoogleToken();
      await googleLogIn(token);
      router.push('/');
    } catch (err) {
      // Handle error
    }
  };

  return (
    <Stack className="login-page">
      {/* Role Selection */}
      <Stack direction="row">
        <Button 
          onClick={() => setSelectedRole('buyer')}
          variant={selectedRole === 'buyer' ? 'contained' : 'outlined'}
        >
          I want to Hire
        </Button>
        <Button 
          onClick={() => setSelectedRole('provider')}
          variant={selectedRole === 'provider' ? 'contained' : 'outlined'}
        >
          I want to Work
        </Button>
      </Stack>

      {/* Login Form */}
      <form onSubmit={handleLogin}>
        <input 
          type="email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input 
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />
        <Button type="submit">Sign In</Button>
      </form>

      {/* Google Login */}
      <Button onClick={handleGoogleLogin}>
        Sign in with Google
      </Button>
    </Stack>
  );
};

export default withLayoutBasic(Login);
```

---

### **2. Marketplace Page (`pages/marketplace/index.tsx`)**

Following existing `pages/property/index.tsx` pattern:

```typescript
import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { GET_PROVIDERS } from '../../../apollo/user/query';
import FilterSidebar from '../../../libs/components/marketplace/FilterSidebar';
import ProviderCard from '../../../libs/components/marketplace/ProviderCard';
import Pagination from '../../../libs/components/marketplace/Pagination';

const Marketplace: NextPage = () => {
  const router = useRouter();
  const [providers, setProviders] = useState([]);
  const [filters, setFilters] = useState({
    categoryId: router.query.category as string || '',
    subCategory: router.query.subcategory ? [router.query.subcategory as string] : [],
    location: router.query.location as string || '',
    maxBudget: parseInt(router.query.budget as string) || 5000,
    sortBy: router.query.sort as string || 'Premium Partners',
    page: parseInt(router.query.page as string) || 1,
    limit: 12,
    search: router.query.search as string || '',
  });

  // Sync filters with URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.categoryId) params.set('category', filters.categoryId);
    if (filters.location) params.set('location', filters.location);
    if (filters.maxBudget) params.set('budget', filters.maxBudget.toString());
    if (filters.sortBy) params.set('sort', filters.sortBy);
    if (filters.page > 1) params.set('page', filters.page.toString());
    
    router.push(`/marketplace?${params.toString()}`, undefined, { shallow: true });
  }, [filters]);

  const { loading, data, refetch } = useQuery(GET_PROVIDERS, {
    fetchPolicy: 'network-only',
    variables: { input: filters },
    notifyOnNetworkStatusChange: true,
    onCompleted: (data) => {
      setProviders(data.getProviders || []);
    },
  });

  const handleCategoryChange = (categoryId: string) => {
    setFilters(prev => ({ ...prev, categoryId, page: 1 }));
  };

  const handleLocationChange = (location: string) => {
    setFilters(prev => ({ ...prev, location, page: 1 }));
  };

  const handleBudgetChange = (budget: number) => {
    setFilters(prev => ({ ...prev, maxBudget: budget, page: 1 }));
  };

  const handleSortChange = (sortBy: string) => {
    setFilters(prev => ({ ...prev, sortBy }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const onSelectProvider = (providerId: string) => {
    router.push(`/provider/${providerId}?fromCategory=${filters.categoryId}`);
  };

  return (
    <Stack className="marketplace-page">
      <Stack direction="row">
        {/* Filter Sidebar */}
        <FilterSidebar
          filters={filters}
          onCategoryChange={handleCategoryChange}
          onLocationChange={handleLocationChange}
          onBudgetChange={handleBudgetChange}
          onSortChange={handleSortChange}
        />

        {/* Provider List */}
        <Stack>
          {loading ? (
            <div>Loading...</div>
          ) : (
            providers.map((provider) => (
              <ProviderCard
                key={provider._id}
                provider={provider}
                onClick={() => onSelectProvider(provider._id)}
              />
            ))
          )}

          {/* Pagination */}
          <Pagination
            currentPage={filters.page}
            totalPages={Math.ceil((data?.getProviders?.total || 0) / filters.limit)}
            onPageChange={handlePageChange}
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

export default Marketplace;
```

---

### **3. Provider Detail Page (`pages/provider/[id].tsx`)**

Following existing `pages/property/detail.tsx` pattern:

```typescript
import React, { useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery, useMutation, useReactiveVar } from '@apollo/client';
import { GET_PROVIDER, GET_PROVIDER_PORTFOLIO, GET_RECOMMENDED_PROVIDERS } from '../../../apollo/user/query';
import { REQUEST_QUOTE, BOOK_CONSULTATION } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { isLoggedIn } from '../../../libs/auth';
import ProviderHeader from '../../../libs/components/provider/ProviderHeader';
import PortfolioSection from '../../../libs/components/provider/PortfolioSection';
import ContactSection from '../../../libs/components/provider/ContactSection';
import RecommendedProviders from '../../../libs/components/provider/RecommendedProviders';

const ProviderDetail: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const user = useReactiveVar(userVar);
  const [showContact, setShowContact] = useState(false);

  const { data: providerData, loading } = useQuery(GET_PROVIDER, {
    fetchPolicy: 'network-only',
    variables: { id },
    skip: !id,
  });

  const { data: portfolioData } = useQuery(GET_PROVIDER_PORTFOLIO, {
    fetchPolicy: 'network-only',
    variables: { providerId: id },
    skip: !id || !isLoggedIn(),
  });

  const { data: recommendedData } = useQuery(GET_RECOMMENDED_PROVIDERS, {
    fetchPolicy: 'cache-and-network',
    variables: {
      providerId: id,
      categoryId: providerData?.getProvider?.categoryId,
    },
    skip: !id || !providerData?.getProvider?.categoryId,
  });

  const [requestQuote] = useMutation(REQUEST_QUOTE);
  const [bookConsultation] = useMutation(BOOK_CONSULTATION);

  const handleRequestQuote = async () => {
    if (!isLoggedIn()) {
      router.push('/signup?role=buyer');
      return;
    }

    try {
      await requestQuote({
        variables: {
          input: {
            providerId: id,
            buyerId: user._id,
            message: '',
          },
        },
      });
      // Show success message
    } catch (err) {
      // Handle error
    }
  };

  const handleBookConsultation = async () => {
    if (!isLoggedIn()) {
      router.push('/signup?role=buyer');
      return;
    }

    try {
      await bookConsultation({
        variables: {
          input: {
            providerId: id,
            buyerId: user._id,
            scheduledAt: new Date().toISOString(),
          },
        },
      });
      // Show success message
    } catch (err) {
      // Handle error
    }
  };

  if (loading) return <div>Loading...</div>;

  const provider = providerData?.getProvider;

  return (
    <Stack className="provider-detail-page">
      {/* Header with CTA Buttons */}
      <ProviderHeader
        provider={provider}
        isLoggedIn={isLoggedIn()}
        onRequestQuote={handleRequestQuote}
        onBookConsultation={handleBookConsultation}
        onSignUp={() => router.push('/signup?role=buyer')}
      />

      {/* Portfolio Section */}
      <PortfolioSection
        portfolio={portfolioData?.getProviderPortfolio}
        isLoggedIn={isLoggedIn()}
        onSignUp={() => router.push('/signup?role=buyer')}
      />

      {/* Contact Section */}
      <ContactSection
        providerId={id as string}
        showContact={showContact}
        isLoggedIn={isLoggedIn()}
        onGetContact={() => setShowContact(true)}
        onSignUp={() => router.push('/signup?role=buyer')}
      />

      {/* Recommended Providers */}
      <RecommendedProviders
        providers={recommendedData?.getRecommendedProviders || []}
        onSelectProvider={(providerId) => router.push(`/provider/${providerId}`)}
      />
    </Stack>
  );
};

export default ProviderDetail;
```

---

### **4. Provider Card Component (`libs/components/marketplace/ProviderCard.tsx`)**

Following existing `libs/components/homepage/TopAgentCard.tsx` pattern:

```typescript
import React from 'react';
import { Stack, Box } from '@mui/material';
import { REACT_APP_API_URL } from '../../config';

interface ProviderCardProps {
  provider: any;
  onClick: () => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onClick }) => {
  const providerImage = provider?.avatar
    ? `${REACT_APP_API_URL}/${provider.avatar}`
    : '/img/profile/defaultProvider.svg';

  return (
    <Stack className="provider-card" onClick={onClick}>
      <Box
        className="provider-avatar"
        style={{ backgroundImage: `url(${providerImage})` }}
      />
      <Stack>
        <strong>{provider.name}</strong>
        <span>{provider.serviceTitle}</span>
        <div>
          <span>⭐ {provider.rating}</span>
          <span>{provider.reviewsCount} reviews</span>
        </div>
        <div>
          <span>Starting at ${provider.startingRate}</span>
          <span>{provider.location}</span>
        </div>
        <Button onClick={onClick}>View Details</Button>
      </Stack>
    </Stack>
  );
};

export default ProviderCard;
```

---

## 🔄 **State Management Patterns**

### **URL State Management**

Following existing pattern from `pages/property/index.tsx`:

```typescript
// Sync filters with URL query params
useEffect(() => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  router.push(`/marketplace?${params.toString()}`, undefined, { shallow: true });
}, [filters]);

// Read from URL on mount
useEffect(() => {
  const category = router.query.category as string;
  const location = router.query.location as string;
  // ... set initial filters from URL
}, [router.query]);
```

### **Reactive Variables**

Use existing `userVar` for authentication state:

```typescript
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';

const user = useReactiveVar(userVar);
const isLoggedIn = !!user._id;
```

---

## 🎯 **Implementation Checklist**

### **Phase 1: Authentication**
- [ ] Update `libs/auth/index.ts` with new login/signup functions
- [ ] Create `pages/login.tsx`
- [ ] Create `pages/signup.tsx`
- [ ] Add LOGIN, GOOGLE_LOGIN, SIGNUP mutations
- [ ] Test authentication flow

### **Phase 2: GraphQL Operations**
- [ ] Add GET_PROVIDERS query
- [ ] Add GET_PROVIDER query
- [ ] Add GET_PROVIDER_PORTFOLIO query
- [ ] Add GET_PROVIDER_CONTACT query
- [ ] Add GET_RECOMMENDED_PROVIDERS query
- [ ] Add REQUEST_QUOTE mutation
- [ ] Add BOOK_CONSULTATION mutation

### **Phase 3: Marketplace Page**
- [ ] Create `pages/marketplace/index.tsx`
- [ ] Create FilterSidebar component
- [ ] Create ProviderCard component
- [ ] Create Pagination component
- [ ] Implement URL state sync
- [ ] Test filtering and pagination

### **Phase 4: Provider Detail**
- [ ] Create `pages/provider/[id].tsx`
- [ ] Create ProviderHeader component
- [ ] Create PortfolioSection component
- [ ] Create ContactSection component
- [ ] Create RecommendedProviders component
- [ ] Implement quote request flow
- [ ] Implement consultation booking flow

### **Phase 5: Navigation**
- [ ] Update navbar with new links
- [ ] Add dark mode toggle
- [ ] Update routing

---

## 📚 **Key Patterns to Follow**

1. **Query Pattern**: Use `useQuery` with `fetchPolicy: 'network-only'` for fresh data
2. **Mutation Pattern**: Call mutation → refetch → show success message
3. **State Pattern**: URL query params for filters, reactive vars for user state
4. **Error Handling**: Try-catch with user-friendly messages
5. **Loading States**: Show spinners during data fetching
6. **Authentication**: Check `isLoggedIn()` before protected actions

---

## 🔗 **Integration with Existing Code**

### **Reuse Existing Patterns**

- ✅ Authentication flow from `libs/auth/index.ts`
- ✅ Apollo Client setup from `apollo/client.ts`
- ✅ Layout components from `libs/components/layout/`
- ✅ Error handling from `libs/sweetAlert.ts`
- ✅ Type definitions from `libs/types/`
- ✅ SCSS structure from `scss/`

### **New Additions**

- ➕ Provider-related types in `libs/types/provider/`
- ➕ Marketplace components in `libs/components/marketplace/`
- ➕ Provider components in `libs/components/provider/`
- ➕ New pages in `pages/`

---

**This guide provides a complete roadmap for implementing the marketplace features using your existing codebase patterns!** 🚀
