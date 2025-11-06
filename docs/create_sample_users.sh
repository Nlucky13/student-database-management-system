#!/bin/bash

# Sample User Creation Script for Supabase
# This script creates authentication users via the Supabase API
# Make sure to set your SUPABASE_URL and SUPABASE_SERVICE_KEY before running

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Supabase Sample Users Creation ===${NC}\n"

# Check if environment variables are set
if [ -z "$SUPABASE_URL" ]; then
    echo -e "${RED}Error: SUPABASE_URL environment variable is not set${NC}"
    echo "Please set it using: export SUPABASE_URL='your_supabase_url'"
    exit 1
fi

if [ -z "$SUPABASE_SERVICE_KEY" ]; then
    echo -e "${RED}Error: SUPABASE_SERVICE_KEY environment variable is not set${NC}"
    echo "Please set it using: export SUPABASE_SERVICE_KEY='your_service_role_key'"
    exit 1
fi

# Function to create a user
create_user() {
    local email=$1
    local password=$2
    local role=$3
    local metadata=$4

    echo -e "${YELLOW}Creating user: ${email}${NC}"

    response=$(curl -s -X POST "${SUPABASE_URL}/auth/v1/admin/users" \
        -H "apikey: ${SUPABASE_SERVICE_KEY}" \
        -H "Authorization: Bearer ${SUPABASE_SERVICE_KEY}" \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"${email}\",
            \"password\": \"${password}\",
            \"email_confirm\": true,
            \"user_metadata\": {
                \"role\": \"${role}\"
            }
        }")

    if echo "$response" | grep -q '"id"'; then
        echo -e "${GREEN}✓ Created: ${email}${NC}"
    else
        echo -e "${RED}✗ Failed to create ${email}${NC}"
        echo "$response"
    fi

    sleep 0.5  # Rate limiting
}

echo "Creating Admin..."
create_user "admin@university.edu" "Admin123!" "admin"

echo -e "\nCreating Teachers..."
create_user "john.smith@university.edu" "Teacher123!" "teacher"
create_user "mary.williams@university.edu" "Teacher123!" "teacher"
create_user "robert.brown@university.edu" "Teacher123!" "teacher"
create_user "jennifer.davis@university.edu" "Teacher123!" "teacher"

echo -e "\nCreating Students..."
create_user "alice.chen@student.edu" "Student123!" "student"
create_user "bob.martinez@student.edu" "Student123!" "student"
create_user "carol.anderson@student.edu" "Student123!" "student"
create_user "david.lee@student.edu" "Student123!" "student"
create_user "emma.wilson@student.edu" "Student123!" "student"
create_user "frank.taylor@student.edu" "Student123!" "student"
create_user "grace.thomas@student.edu" "Student123!" "student"
create_user "henry.moore@student.edu" "Student123!" "student"

echo -e "\nCreating Parents..."
create_user "parent.chen@email.com" "Parent123!" "parent"
create_user "parent.martinez@email.com" "Parent123!" "parent"
create_user "parent.anderson@email.com" "Parent123!" "parent"

echo -e "\n${GREEN}=== User Creation Complete ===${NC}"
echo -e "\nTest Credentials:"
echo -e "  Admin:   admin@university.edu / Admin123!"
echo -e "  Teacher: john.smith@university.edu / Teacher123!"
echo -e "  Student: alice.chen@student.edu / Student123!"
echo -e "  Parent:  parent.chen@email.com / Parent123!"
echo -e "\nSee docs/SAMPLE_DATA_GUIDE.md for complete list of accounts\n"
