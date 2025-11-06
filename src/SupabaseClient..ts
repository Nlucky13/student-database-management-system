import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nxfcorcxnjikdwoktlxt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54ZmNvcmN4bmppa2R3b2t0bHh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NDg5OTAsImV4cCI6MjA3NjQyNDk5MH0.R3R8uY6h6HPnSc3kv8tLIgTFRw6SfTcgA9yQwpFNb7k';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

