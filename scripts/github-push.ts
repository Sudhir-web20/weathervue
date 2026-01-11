// GitHub Push Script - Uses Replit GitHub Integration
import { Octokit } from '@octokit/rest';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

async function main() {
  try {
    const octokit = await getGitHubClient();
    
    // Get authenticated user
    const { data: user } = await octokit.users.getAuthenticated();
    console.log(`Authenticated as: ${user.login}`);
    
    const repoName = 'weathervue';
    const repoDescription = 'A modern, AI-powered weather app with glass-morphism UI, dynamic gradients, and intelligent insights';
    
    // Check if repo exists
    try {
      await octokit.repos.get({
        owner: user.login,
        repo: repoName
      });
      console.log(`Repository ${repoName} already exists!`);
      console.log(`URL: https://github.com/${user.login}/${repoName}`);
    } catch (error: any) {
      if (error.status === 404) {
        // Create the repository
        const { data: repo } = await octokit.repos.createForAuthenticatedUser({
          name: repoName,
          description: repoDescription,
          private: false,
          auto_init: false
        });
        console.log(`Created repository: ${repo.html_url}`);
        console.log(`\nTo push your code, run these commands in the Shell:`);
        console.log(`git remote add origin https://github.com/${user.login}/${repoName}.git`);
        console.log(`git push -u origin main`);
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
