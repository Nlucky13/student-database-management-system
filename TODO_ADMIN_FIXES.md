# Admin Portal Fixes - TODO List

## Issues Identified
- [ ] Missing enrollment API endpoints in server
- [ ] Enrollment function passes course title instead of course ID
- [ ] Fees management passes student ID instead of fee ID
- [ ] Student type mismatch: roll vs roll_number
- [ ] Inconsistent data mapping between frontend and backend

## Fixes Required
- [ ] Add enrollment routes to server (index.tsx)
- [ ] Fix enrollStudentToCourse to pass courseId instead of course title
- [ ] Fix FeesManagement to use feeId for payment processing
- [ ] Align Student type with backend response (roll_number)
- [ ] Update data mapping in AdminPortal components
- [ ] Ensure proper API integration in all hooks

## Testing Required
- [ ] Test enrollment functionality
- [ ] Test fees payment processing
- [ ] Verify all CRUD operations work with API
- [ ] Check data consistency across components
