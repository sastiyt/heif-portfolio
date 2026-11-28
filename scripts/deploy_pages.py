"""Deploy the current Pages artifact through GitHub's REST API.
Uses only the workflow's ephemeral GitHub and OIDC tokens; never logs tokens.
"""
import json
import os
import time
import urllib.request

API = os.environ['GITHUB_API_URL']
REPO = os.environ['GITHUB_REPOSITORY']
TOKEN = os.environ['GH_TOKEN']

def request(url, token=TOKEN, data=None):
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(url, data=body, headers={
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Cache-Control': 'no-cache',
    })
    with urllib.request.urlopen(req, timeout=40) as response:
        return json.load(response)

artifact = None
for attempt in range(12):
    result = request(f"{API}/repos/{REPO}/actions/runs/{os.environ['GITHUB_RUN_ID']}/artifacts")
    artifact = next((a for a in result.get('artifacts', [])
                     if a['name'] == os.environ['ARTIFACT_NAME'] and not a['expired']), None)
    if artifact:
        break
    time.sleep(5)
if not artifact:
    raise SystemExit('The uploaded Pages artifact is not yet available.')

identity = request(os.environ['ACTIONS_ID_TOKEN_REQUEST_URL'],
                   token=os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN'])['value']
deployment = request(f'{API}/repos/{REPO}/pages/deployments', data={
    'artifact_id': artifact['id'],
    'pages_build_version': os.environ['GITHUB_SHA'],
    'oidc_token': identity,
})
# Release the token reference immediately after the authenticated request.
del identity
print('Pages deployment created.')
for attempt in range(100):
    result = request(f"{API}/repos/{REPO}/pages/deployments/{deployment['id']}")
    status = result.get('status')
    if status == 'succeed':
        url = deployment.get('page_url', 'https://heif.work/')
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
            output.write('page_url=' + url + '\n')
        print('Published successfully: ' + url)
        break
    if status in {'errored', 'failed', 'cancelled', 'deployment_failed', 'deployment_content_failed'}:
        raise SystemExit('Pages deployment failed: ' + status)
    time.sleep(5)
else:
    raise SystemExit('Pages deployment did not finish within the polling period.')
