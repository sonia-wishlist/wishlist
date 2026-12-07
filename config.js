// Настройки подключения к Supabase (публичный ключ безопасен для фронтенда благодаря RLS).
window.SB_URL = 'https://iwmhzwegcbnmueekoswb.supabase.co';
window.SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3bWh6d2VnY2JubXVlZWtvc3diIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1MDcwMzUsImV4cCI6MjExMjA4MzAzNX0.TY4V0dAaoEAKx7WCnlbk32lZSL2VP5YKzPHW-blLYP8';
window.sb = window.supabase.createClient(window.SB_URL, window.SB_KEY);
