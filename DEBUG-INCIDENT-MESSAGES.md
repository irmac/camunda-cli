# Debugging Incident Messages

If you're seeing blank message values in the interactive incident table, here's how to diagnose the issue:

## Quick Test

1. **Run with debugging enabled:**
   ```bash
   NODE_ENV=development camunda-util incidents --interactive
   ```

2. **Look for debug output** when you select a process and view incident details. You should see:
   ```
   Incident object keys: ['id', 'processDefinitionId', 'processInstanceId', ...]
   incidentMessage value: <the actual value or undefined>
   incidentMessage type: string | undefined
   ```

## Common Issues and Solutions

### 1. **Field Not Populated by Camunda**
**Symptoms:** Debug shows `incidentMessage value: undefined`

**Cause:** Your Camunda server/process doesn't populate the incidentMessage field

**Solutions:**
- Check your Camunda process definitions to ensure they set incident messages
- Some incident types may not have messages by default
- Consider using `annotation` field if available

### 2. **Different Field Name**
**Symptoms:** Debug shows the incident object but missing `incidentMessage`

**Cause:** Different Camunda version or configuration uses different field names

**Solutions:**
- Check if the incident object has fields like: `message`, `errorMessage`, `description`, etc.
- Update the code to use the correct field name

### 3. **Empty/Whitespace Values**
**Symptoms:** Debug shows `incidentMessage value: ""` or whitespace

**Cause:** Camunda is returning empty strings instead of null/undefined

**Solution:** The code now handles this case and shows "No message"

### 4. **Console Output Issues**
**Symptoms:** Messages exist in debug but don't appear in table

**Cause:** Terminal/console display issues

**Solutions:**
- Try a different terminal
- Check terminal width (should be at least 80 characters)
- Try without colors: `NO_COLOR=1 camunda-util incidents --interactive`

## Manual API Check

You can also check the raw Camunda API response:

```bash
# Replace with your Camunda server URL
curl "http://localhost:8080/engine-rest/incident" | jq '.[0]'
```

Look for the `incidentMessage` field in the response. If it's missing or empty, that's the source of the issue.

## Code Locations

- **Interactive incident display:** `src/commands/interactive-incidents.ts:137-146`
- **Incident type definition:** `src/types/camunda.ts:64` 
- **API call:** `src/services/camunda-client.ts:98-106`

## Getting Help

If messages are still blank after checking the above:

1. **Share debug output** from the console
2. **Share a sample incident object** from the debug logs (remove sensitive data)
3. **Specify your Camunda version** and setup details