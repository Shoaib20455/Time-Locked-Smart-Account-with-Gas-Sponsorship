# Time-Locked Smart Account with Gas Sponsorship

## Project Overview

This project implements Account Abstraction (ERC-4337) with a time-lock feature, allowing users to create smart contract wallets that remain locked until a specified future timestamp. The system includes gas sponsorship capabilities via a custom paymaster.

---

## Key Features

### Time-Locked Accounts
- Smart contract wallets that automatically reject all transactions before a predefined unlock time
- Once unlocked, accounts function as normal ERC-4337 compliant smart accounts
- Built-in security against premature access

### Gas Sponsorship System
Custom paymaster that sponsors gas fees for:
- **Account creation** — Zero-cost wallet deployment
- **Unlocked accounts** — Gas-free transactions after time lock expires
- **Security-first design** — Paymaster automatically rejects locked accounts

### Factory Pattern
- Predictable CREATE2 address generation
- Efficient account deployment
- Easy account management and tracking

---

## Technical Architecture

```
User → Factory → TimeLockAccount → EntryPoint → Blockchain
          │
          └── Paymaster (Gas Sponsorship)
```

### Core Components

1. **TimeLockAccount** — Extends SimpleAccount with time-based access control
2. **TimeLockAccountFactory** — Creates and manages time-locked accounts
3. **TimeLockPaymaster** — Sponsors gas fees for eligible operations
4. **MyEntryPoint** — ERC-4337 EntryPoint for bundling UserOperations

---

## Use Cases

- **Time-locked savings** — Funds inaccessible until maturity date
- **Vesting schedules** — Gradual access to tokens or assets
- **Delayed transactions** — Scheduled payments or transfers
- **Testnet onboarding** — Sponsored gas for new users

---

## Security Features

- Inherits all ERC-4337 security guarantees
- Time locks enforced at validation level
- Paymaster validates both account creation and unlock status
- No single point of failure

---

## Innovation

This project demonstrates a practical implementation of **conditional gas sponsorship** where the paymaster intelligently decides when to sponsor transactions based on account state and time conditions, creating a seamless user experience while maintaining security.