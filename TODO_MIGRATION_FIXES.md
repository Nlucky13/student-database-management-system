# Migration Fixes - TODO List

## Issues Identified
- [x] Backend uses lowercase table names but SQL creates quoted capital names
- [x] AdminPortal enrollment uses local updates instead of API calls
- [x] Fees management passes wrong ID type
- [x] useStudentData.ts still uses kv_store
- [x] Student type mismatch between frontend and backend

## Fixes Applied
- [x] Updated SUPABASE_SETUP.sql to use lowercase table names
- [x] Updated table schema (name->title, enrollment_number->roll_number, capacity->max_students, Fees->fee)
- [x] Updated all references in indexes, triggers, policies, views
- [x] Add enrollment API functions
- [x] Fix fees management to use feeId
- [x] Update useStudentData.ts to use new table subscriptions
- [x] Align Student type with backend response

## Testing Required
- [ ] Test admin enrollment functionality
- [ ] Test fees payment processing
- [ ] Verify real-time subscriptions work
- [ ] Check all CRUD operations
- [ ] Validate RLS policies
