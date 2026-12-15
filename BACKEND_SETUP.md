# Backend Setup for Manager Page Authentication

## Required Backend Endpoint

The manager page now fetches the Google OAuth Client ID from your backend API instead of hardcoding it. You need to add this endpoint:

### Endpoint: `GET /api/auth/google-client-id`

**Response Format:**
```json
{
  "clientId": "166373870277-a0ub7e644ur370mef5cjvvsnmp4t2dr4.apps.googleusercontent.com"
}
```

**OR:**
```json
{
  "client_id": "166373870277-a0ub7e644ur370mef5cjvvsnmp4t2dr4.apps.googleusercontent.com"
}
```

### Security Notes

1. **Client IDs are public by design** - OAuth 2.0 Client IDs are meant to be exposed in client-side code. This is normal and expected.

2. **Real security comes from Google Console settings:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Select your OAuth 2.0 Client ID
   - Under "Authorized JavaScript origins", add only your production domain
   - Under "Authorized redirect URIs", add your callback URLs
   - This prevents unauthorized domains from using your Client ID

3. **Never expose the Client Secret** - Only the Client ID should be in your frontend/API. The Client Secret must stay on your backend server only.

### Example Implementation

**Node.js/Express:**
```javascript
app.get('/api/auth/google-client-id', (req, res) => {
  res.json({
    clientId: process.env.GOOGLE_CLIENT_ID || '166373870277-a0ub7e644ur370mef5cjvvsnmp4t2dr4.apps.googleusercontent.com'
  });
});
```

**Python/Flask:**
```python
@app.route('/api/auth/google-client-id', methods=['GET'])
def get_google_client_id():
    return jsonify({
        'clientId': os.getenv('GOOGLE_CLIENT_ID', '166373870277-a0ub7e644ur370mef5cjvvsnmp4t2dr4.apps.googleusercontent.com')
    })
```

### Environment Variable

Store your Client ID in an environment variable:
```bash
GOOGLE_CLIENT_ID=166373870277-a0ub7e644ur370mef5cjvvsnmp4t2dr4.apps.googleusercontent.com
```

This way, you can use different Client IDs for development and production environments.
