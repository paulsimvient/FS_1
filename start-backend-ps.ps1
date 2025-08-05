# PowerShell script to start the backend server
Set-Location "C:\Users\pauls\Documents\Omniverse Projects\WebTests"
& uvicorn backend.main:app --reload 