export const typeDefs = `#graphql
  scalar DateTime

  type User {
    id: ID!
    email: String!
    name: String!
    createdAt: DateTime!
    portfolios: [Portfolio!]!
  }

  type Portfolio {
    id: ID!
    name: String!
    description: String
    currency: Currency!
    isDefault: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    holdings: [Holding!]!
    holdingsCount: Int!
  }

  enum Currency {
    USD
    EUR
    GBP
  }

  type Holding {
    id: ID!
    ticker: String!
    shares: Float!
    averageCostBasis: Float
    notes: String
    addedAt: DateTime!
  }

  type Query {
    me: User
    portfolios: [Portfolio!]!
    portfolio(id: ID!): Portfolio
    defaultPortfolio: Portfolio
  }

  type Mutation {
    createPortfolio(input: CreatePortfolioInput!): Portfolio!
    updatePortfolio(id: ID!, input: UpdatePortfolioInput!): Portfolio!
    deletePortfolio(id: ID!): DeleteResult!
    setDefaultPortfolio(id: ID!): Portfolio!
    addHolding(portfolioId: ID!, input: AddHoldingInput!): Holding!
    updateHolding(id: ID!, input: UpdateHoldingInput!): Holding!
    removeHolding(portfolioId: ID!, ticker: String!): DeleteResult!
  }

  input CreatePortfolioInput {
    name: String!
    description: String
    currency: Currency
  }

  input UpdatePortfolioInput {
    name: String
    description: String
    currency: Currency
  }

  input AddHoldingInput {
    ticker: String!
    shares: Float!
    averageCostBasis: Float
    notes: String
  }

  input UpdateHoldingInput {
    shares: Float
    averageCostBasis: Float
    notes: String
  }

  type DeleteResult {
    success: Boolean!
    message: String!
  }
`
