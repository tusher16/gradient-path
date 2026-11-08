// Domain 5: Security, compliance and governance. Question reels text; format and rules in ../question-reels-data.js.
// Sources: each question's own x text and topics.js (securing-ai, data-lineage, governance). p57 (the four-pair matching
// question) lives in ../question-reels-data.js.
const n = (s, why, when) => ({ s, why, when });
const R = {};
const GOV = 'CloudTrail = who did it. Config = is it still set right. Inspector = is it vulnerable.';
const LIN = 'Lineage = the family tree. Catalogue = the library index. Cite your sources like a good essay.';
const SCOPES = (ok) => ({ type: 'pipeline', fig: { steps: ['Scope 1: consumer app', 'Scope 2: enterprise app', 'Scope 3: pre-trained models', 'Scope 4: fine-tuned models', 'Scope 5: self-trained models'], ok: [ok] } });
const AGENT = (ctl) => ({ type: 'layers', fig: { flow: ['Employee', 'Agent', 'Tickets'], gates: [{ after: 0, l: 'Identity', sub: 'whose credentials' }, { after: 1, l: 'Policy', sub: 'what tools may do' }],
  side: { l: 'Observability', sub: 'shows it after the fact' }, ctl } });
const SCOPE_RULE = 'Scope 1 consumer app, 2 enterprise app, 3 build on an FM, 4 fine-tune it, 5 train from scratch.';

R.p28 = {
  decide: ['find every file that contains personal data', 'data in Amazon S3'],
  decode: 'Before training on files in S3, the company must discover which ones hold personal data. Which service searches S3 for sensitive data?',
  rs: ['Amazon Macie'],
  why: 'Macie uses ML to discover personal data (PII) and other sensitive data in S3.',
  no: [
    n('Amazon Inspector', 'Inspector scans software for vulnerabilities, and it does not look inside files for personal data.', 'a team had to scan container images for known CVEs'),
    n('AWS Trusted Advisor', 'Trusted Advisor checks your account against best practices, and it does not search files for personal data.', 'a team wanted a checklist of cost, security and performance recommendations'),
    n('AWS Artifact', 'Artifact hosts AWS compliance reports, and it does not scan your files.', 'auditors needed AWS’s SOC or ISO reports'),
  ],
  rule: 'Macie = find the secrets in S3.',
};

R.p29 = {
  decide: ['exactly which datasets', 'which versions of them', 'trained a production model'],
  decode: 'Auditors want the family tree of a model: what data went into it, and which version. Which practice records that?',
  rs: ['Tracking data lineage'],
  why: 'Data lineage records where data came from and how it flowed into each model, so you can show which datasets and versions trained it.',
  no: [
    n('Raising the temperature', 'Temperature changes how random generated wording is and records nothing about training data.', 'you wanted more varied, creative replies'),
    n('Prompt caching', 'Prompt caching is a cost and latency feature and records nothing about training data.', 'a repeated long prompt prefix was costing too much'),
    n('Few-shot prompting', 'Few-shot prompting puts examples in a prompt and records nothing about training data.', 'a prompt carried three worked examples before the question'),
  ],
  rule: LIN,
};

R.p30 = {
  decide: ['SOC 2 and ISO reports', 'AWS’s'],
  decode: 'The team wants AWS’s own audit reports. Which service hands those out on demand?',
  rs: ['AWS Artifact'],
  why: 'Artifact provides on-demand access to AWS’s own compliance reports and agreements, such as SOC and ISO.',
  no: [
    n('AWS CloudTrail', 'CloudTrail logs API calls and does not supply AWS’s compliance reports.', 'auditors asked who called an API and when'),
    n('AWS Config', 'Config tracks resource configuration and does not supply compliance reports about AWS.', 'a team wanted to check that every notebook had encryption enabled'),
    n('Amazon Inspector', 'Inspector scans software for vulnerabilities and does not supply AWS’s reports.', 'container images had to be scanned for known CVEs'),
  ],
  rule: 'Artifact = AWS’s paperwork: SOC, ISO and agreements, on demand.',
};

R.p35 = {
  decide: ['on behalf of signed-in employees', 'refunds under $100', 'enforced rule'],
  decode: 'Two jobs: act as the signed-in employee, and stop larger refunds with a rule that is enforced, not just requested.',
  rs: ['AgentCore Identity', 'AgentCore Policy'],
  why: [
    'Identity decides whose credentials the agent uses, so it can act as the signed-in employee.',
    'Policy enforces what the agent’s tools may do, such as allowing refunds only under $100.',
  ],
  no: [
    n('A line in the system prompt', 'A line in the system prompt is a request, not an enforced rule, so the agent could still issue a larger refund.', 'a polite reminder to the model was acceptable and no hard limit was needed'),
    n('A Guardrails denied topic', 'A denied topic blocks all discussion of refunds, which would stop legitimate refunds too.', 'a chatbot had to refuse a whole subject such as investment advice'),
    n('AgentCore Observability', 'Observability only shows a violation after it happened, and it does not prevent one.', 'the team needed to review what agents did after the fact'),
  ],
  rule: 'Identity = whose credentials. Policy = what the tools may do. A prompt is a request, not a rule.',
  scene: AGENT(['gate0', 'gate1']),
};

R.p36 = {
  decide: ['answers from its own documents through Knowledge Bases', 'does not change any model’s weights'],
  decode: 'The company builds an app on an existing foundation model, using RAG, without changing the model. Which scope is that?',
  rs: ['Scope 3: pre-trained models'],
  why: 'Building your own application on an existing FM through an API, including RAG, is Scope 3.',
  no: [
    n('Scope 2: enterprise app', 'Scope 2 is buying a SaaS product with GenAI built in, and this company builds its own chatbot.', 'staff used a licensed SaaS product with a built-in AI assistant'),
    n('Scope 4: fine-tuned models', 'Scope 4 changes the model’s weights, and this company changes none.', 'the company fine-tuned the foundation model on its own data'),
    n('Scope 5: self-trained models', 'Scope 5 trains a model from scratch, and this company uses an existing model.', 'the company trained its own model from raw data'),
  ],
  rule: SCOPE_RULE,
  scene: SCOPES(2),
};

R.p37 = {
  decide: ['licensed SaaS CRM product', 'built-in generative AI writing assistant', 'builds nothing itself'],
  decode: 'The company buys a business product that includes GenAI, and builds nothing. Which scope is that?',
  rs: ['Scope 2: enterprise app'],
  why: 'A business product with GenAI features, bought under an enterprise agreement, is Scope 2.',
  no: [
    n('Scope 1: consumer app', 'Scope 1 is a public consumer service such as a free chatbot, not a licensed business product.', 'staff pasted work into a free public chatbot'),
    n('Scope 3: pre-trained models', 'Scope 3 means building your own app on a pre-trained model, and this company builds nothing.', 'the company built its own chatbot on a foundation model through an API'),
    n('Scope 4: fine-tuned models', 'Scope 4 means changing a model’s weights yourself, and this company changes nothing.', 'the company fine-tuned a model on its own data'),
  ],
  rule: SCOPE_RULE,
  scene: SCOPES(1),
};

R.p47 = {
  decide: ['which IAM role invoked a Bedrock model last Tuesday', 'alarm when model latency rises'],
  decode: 'Two different jobs: who called the model, and how is it running. Pair each job with the right service.',
  rs: ['CloudTrail audits; CloudWatch alarms'],
  why: 'CloudTrail records who called which API and when, which answers the auditor. CloudWatch holds metrics and alarms, which gives the latency alarm.',
  no: [
    n('Auditor and alarm swapped', 'This swaps the two: CloudWatch holds metrics and alarms, and CloudTrail records who called which API.', 'CloudWatch were the service that records API callers'),
    n('AWS Config for both', 'AWS Config tracks resource configuration, and it neither records callers nor raises latency alarms.', 'both jobs were about whether a resource still meets its rules'),
    n('Artifact and Trusted Advisor', 'Artifact holds AWS’s compliance reports and Trusted Advisor runs best-practice checks, so neither answers these questions.', 'the team needed AWS’s SOC reports and a best-practice checklist'),
  ],
  rule: 'CloudTrail = who did it. CloudWatch = how it is running (metrics, alarms).',
};

R.a57 = {
  decide: ['shared responsibility model for Amazon Bedrock', 'belongs to the customer'],
  decode: 'AWS secures the cloud itself, and the customer secures what it puts in the cloud. Which task is on the customer’s side?',
  rs: ['Managing IAM permissions and your data'],
  why: 'AWS secures the cloud itself, while the customer secures what it puts in the cloud: identities, permissions, data and configuration.',
  no: [
    n('Data-centre security', 'Physical security of AWS data centres is AWS’s side of the shared responsibility model.', 'the company ran its own data centre'),
    n('Patching the host hardware', 'Patching the hardware that hosts Bedrock is AWS’s side of the shared responsibility model.', 'the company ran its own servers and had to patch them'),
    n('Provider infrastructure', 'Maintaining the model provider’s infrastructure is on the provider and AWS side, not the customer’s.', 'the company hosted its own model on its own infrastructure'),
  ],
  rule: 'AWS secures the cloud. You secure what you put in it: identities, permissions, data, configuration.',
  scene: { type: 'contrast', fig: {
    a: { t: 'AWS', rows: ['Physical data centres', 'Hardware and patching', 'Provider infrastructure'] },
    b: { t: 'You', rows: ['Who may call (IAM)', 'Data in your prompts', 'Your configuration'] },
    labels: ['the building', 'the platform', 'the setup'], win: 'b', decide: 'Identities and data are on your side' } },
};

R.a58 = {
  decide: ['traffic from its VPC to Amazon Bedrock', 'never crosses the public internet'],
  decode: 'The traffic must stay on a private path from the VPC to the service. Which AWS feature creates that path?',
  rs: ['AWS PrivateLink (interface VPC endpoint)'],
  why: 'PrivateLink gives private connectivity from a VPC to supported AWS services, so traffic never crosses the public internet.',
  no: [
    n('Amazon CloudFront', 'CloudFront is a content delivery network and does not create a private path to Bedrock.', 'a website needed to serve static files fast around the world'),
    n('An internet gateway', 'An internet gateway is the public route out of a VPC, the opposite of private.', 'a VPC needed a path to reach the public internet'),
    n('AWS Trusted Advisor', 'Trusted Advisor gives recommendations and does not route traffic.', 'a team wanted a checklist of best-practice checks'),
  ],
  rule: 'PrivateLink = private road from your VPC to the service.',
  scene: { type: 'layers', fig: { flow: ['Your VPC', 'Bedrock'], gates: [{ after: 0, l: 'PrivateLink', sub: 'a private path' }], side: { l: 'Public internet', sub: 'never crossed' }, ctl: 'gate0' } },
};

R.a59 = {
  decide: ['encrypted with keys the company controls', 'can rotate'],
  decode: 'The company wants control of the encryption keys and their rotation. Which service manages keys?',
  rs: ['AWS KMS with customer managed keys'],
  why: 'KMS customer managed keys give the company control over its encryption keys and their rotation.',
  no: [
    n('Amazon Macie', 'Macie discovers sensitive data and does not manage encryption keys.', 'a team had to find personal data in S3 buckets'),
    n('Amazon Inspector', 'Inspector finds software vulnerabilities and does not manage keys.', 'container images had to be scanned for known CVEs'),
    n('AWS Artifact', 'Artifact hosts AWS compliance reports and does not manage keys.', 'auditors needed AWS’s SOC or ISO reports'),
  ],
  rule: 'KMS = locked, with keys you control and rotate.',
};

R.a60 = {
  decide: ['on behalf of a signed-in employee', 'using that employee’s permissions'],
  decode: 'The agent must act as the employee, with the employee’s own permissions. Which AgentCore capability manages that?',
  rs: ['Amazon Bedrock AgentCore Identity'],
  why: 'AgentCore Identity manages who an agent acts as and the credentials it uses with external services.',
  no: [
    n('Amazon Polly', 'Polly turns text into speech and does not manage who an agent acts as.', 'an app had to read text aloud in a natural voice'),
    n('AWS Glue', 'Glue is data integration for moving and preparing data, not agent credentials.', 'a team needed ETL jobs between data stores'),
    n('Bedrock Model Evaluation', 'Model Evaluation scores models and does not manage an agent’s credentials.', 'a team needed to compare two models for helpfulness'),
  ],
  rule: 'AgentCore Identity = whose credentials the agent uses.',
};

R.a61 = {
  decide: ['central metadata catalogue', 'datasets used for ML'],
  decode: 'The team wants a catalogue that describes datasets so they can be found and traced. Which AWS service is the catalogue?',
  rs: ['AWS Glue Data Catalog'],
  why: 'The Glue Data Catalog stores table and dataset metadata, so data can be found and traced.',
  no: [
    n('Amazon CloudWatch', 'CloudWatch monitors metrics and logs and does not catalogue datasets.', 'the team needed an alarm when latency rose'),
    n('Amazon Rekognition', 'Rekognition analyses images and does not catalogue datasets.', 'a team needed to detect objects or unsafe content in photos'),
    n('Amazon Lex', 'Amazon Lex builds chatbots and does not catalogue datasets.', 'a team needed a chatbot that understands intents'),
  ],
  rule: LIN,
};

R.a62 = {
  decide: ['which IAM user invoked a Bedrock model', 'and when'],
  decode: 'The team wants a record of who called the model and when. Which service logs API calls?',
  rs: ['AWS CloudTrail'],
  why: 'CloudTrail records API calls with the caller, the time and the parameters.',
  no: [
    n('AWS Artifact', 'Artifact holds AWS’s compliance reports and does not record who called what.', 'auditors needed AWS’s SOC or ISO reports'),
    n('AWS Config', 'Config tracks resource configuration rather than who called what.', 'a team wanted to check every resource against its rules'),
    n('Amazon Polly', 'Polly turns text into speech and records no API calls.', 'an app had to read text aloud in a natural voice'),
  ],
  rule: GOV,
};

R.a63 = {
  decide: ['continuously', 'every SageMaker notebook instance', 'flag any that do not'],
  decode: 'The team wants a rule checked all the time against resource settings. Which service evaluates configuration?',
  rs: ['AWS Config'],
  why: 'Config rules evaluate resource configuration continuously and flag anything that does not comply, such as a notebook without encryption.',
  no: [
    n('Amazon Inspector', 'Inspector scans software for vulnerabilities and does not check whether encryption is switched on.', 'container images had to be scanned for known CVEs'),
    n('AWS Artifact', 'Artifact serves AWS compliance reports and does not check your resources.', 'auditors needed AWS’s SOC or ISO reports'),
    n('Amazon Macie', 'Macie finds sensitive data in S3 and does not check resource settings.', 'a team had to discover personal data in buckets'),
  ],
  rule: GOV,
};

R.a64 = {
  decide: ['container images used for model hosting', 'known software vulnerabilities'],
  decode: 'The scan is for known software flaws in container images. Which service looks for those?',
  rs: ['Amazon Inspector'],
  why: 'Inspector scans EC2 instances, container images and Lambda functions for known software vulnerabilities.',
  no: [
    n('Amazon Macie', 'Macie finds sensitive data in S3 and does not scan images for vulnerabilities.', 'a team had to discover personal data in buckets'),
    n('AWS Config', 'Config tracks resource configuration and does not scan images for vulnerabilities.', 'a team wanted to check that every resource meets its rules'),
    n('AWS CloudTrail', 'CloudTrail logs API calls and does not scan images for vulnerabilities.', 'auditors asked who called an API and when'),
  ],
  rule: GOV,
};

R.a65 = {
  decide: ['public consumer chatbot', 'Security Scoping Matrix'],
  decode: 'Staff use a public service they do not own. Which scope sits at the least-control end of the matrix?',
  rs: ['Scope 1: consumer app'],
  why: 'Using a public GenAI service you do not own is Scope 1, where you control the least.',
  no: [
    n('Scope 3: pre-trained models', 'Scope 3 means building your own application on a pre-trained model, and these employees build nothing.', 'the company built its own chatbot on a foundation model'),
    n('Scope 4: fine-tuned models', 'Scope 4 means changing a model’s weights yourself, and these employees change nothing.', 'the company fine-tuned a model on its own data'),
    n('Scope 5: self-trained models', 'Scope 5 means training a model from scratch, and these employees train nothing.', 'the company trained its own model from raw data'),
  ],
  rule: SCOPE_RULE,
  scene: SCOPES(0),
};

R.b57 = {
  decide: ['least privilege', 'calls Amazon Bedrock'],
  decode: 'Least privilege means only the actions and resources that are needed, and nothing wider.',
  rs: ['Allow only InvokeModel on the models it needs'],
  why: 'Least privilege grants only the actions and resources the application requires: bedrock:InvokeModel on the specific models it needs.',
  no: [
    n('bedrock:* on all models', 'Allowing a wildcard on all actions and models grants far more than the application needs.', 'the application was a throwaway test in a sandbox account'),
    n('Any model, only inside VPC', 'A VPC condition limits where calls come from, not what the role may do, so it still allows any model.', 'the question was about restricting where calls originate'),
    n('Read every S3 bucket', 'Reading every S3 bucket in the account is blanket access, far beyond what the application needs.', 'the application had to read every bucket to do its job'),
  ],
  rule: 'Least privilege = only the actions and resources the job needs, nothing wider.',
};

R.b58 = {
  decide: ['API keys for a third-party tool', 'stored securely and rotated'],
  decode: 'Secrets must be stored safely and rotated, not left lying around. Which service does that?',
  rs: ['AWS Secrets Manager'],
  why: 'Secrets Manager stores credentials securely and can rotate them.',
  no: [
    n('Hard-code keys in the prompt', 'Putting keys in the system prompt exposes them, because a prompt can leak.', 'the key was a public demo key with no access to anything'),
    n('Keys in a public bucket', 'A public S3 bucket exposes the keys to anyone who finds it.', 'the files were meant to be public, such as a website image'),
    n('Show them on a dashboard', 'A CloudWatch dashboard displays values to everyone who can see it, which exposes the keys.', 'the values were harmless metrics such as latency'),
  ],
  rule: 'Secrets Manager = locked box for credentials, with rotation. Never keys in prompts, buckets or dashboards.',
};

R.b59 = {
  decide: ['reduce hallucinations', 'Select TWO'],
  decode: 'Hallucinations drop when answers are tied to trusted sources and checked against them. Pick those two measures.',
  rs: ['Ground responses with RAG', 'Contextual grounding check'],
  why: [
    'Grounding responses in trusted documents with RAG gives the model real text to answer from.',
    'A contextual grounding check validates that a response is supported by the source.',
  ],
  no: [
    n('Increase the temperature', 'A higher temperature adds randomness, which makes invented content more likely.', 'you wanted more varied, creative output'),
    n('Remove the system prompt', 'Removing the system prompt removes the instructions that keep the model on task.', 'the instructions were being replaced by a better prompt'),
    n('More maximum output tokens', 'A longer output limit lets replies run longer and does not make them more accurate.', 'replies were being cut off before they finished'),
  ],
  rule: 'Fewer hallucinations: ground it with RAG, then check that answers are supported by the source.',
};

R.b60 = {
  decide: ['refund tool may only issue refunds under $100', 'enforces rules on what tools may do'],
  decode: 'A hard limit on what a tool can do. Which AgentCore capability enforces rules like an amount limit?',
  rs: ['Policy in Amazon Bedrock AgentCore'],
  why: 'Policy in AgentCore defines and enforces rules on what an agent’s tools may do, such as an amount limit.',
  no: [
    n('AgentCore Identity', 'Identity manages whose credentials the agent uses and does not enforce an amount limit.', 'the agent had to act as the signed-in employee'),
    n('A Guardrails denied topic', 'A denied topic blocks a subject in text, and it would stop all refund talk, not just large refunds.', 'a chatbot had to refuse a whole subject'),
    n('AgentCore Observability', 'Observability shows what happened after the fact and does not prevent a large refund.', 'the team needed to review what the agent had done'),
  ],
  rule: 'Identity = whose credentials. Policy = what the tools may do. Observability = what happened.',
  scene: AGENT('gate1'),
};

R.b61 = {
  decide: ['protects privacy', 'sharing training data with analysts'],
  decode: 'Analysts need the data, but not people’s personal details. Which practice protects privacy?',
  rs: ['Masking or anonymising personal data'],
  why: 'Masking and anonymisation are privacy-enhancing techniques: analysts get useful data without people’s personal details.',
  no: [
    n('Raising the temperature', 'Temperature changes how random generated wording is and does nothing for privacy.', 'you wanted more varied, creative replies'),
    n('Increasing the chunk size', 'Chunk size changes how documents are split for retrieval and does nothing for privacy.', 'retrieval returned passages that were too small'),
    n('Turning off CloudTrail', 'Turning off CloudTrail removes the audit trail, which makes privacy worse, not better.', 'the team wanted to audit who accessed the data'),
  ],
  rule: 'Share data safely: mask or anonymise personal data, and keep the audit trail on.',
};

R.b62 = {
  decide: ['column-level access', 'data lake'],
  decode: 'Analysts need access down to individual columns of a data lake. Which service manages fine-grained permissions?',
  rs: ['AWS Lake Formation'],
  why: 'Lake Formation manages fine-grained permissions on a data lake, down to the database, table and column.',
  no: [
    n('Amazon Polly', 'Polly turns text into speech and manages no data permissions.', 'an app had to read text aloud in a natural voice'),
    n('Amazon CloudFront', 'CloudFront is a content delivery network and manages no data lake permissions.', 'a website needed to serve static files fast around the world'),
    n('Amazon Lex', 'Amazon Lex builds chatbots and manages no data lake permissions.', 'a team needed a chatbot that understands intents'),
  ],
  rule: 'Lake Formation = who may see which database, table and column in the data lake.',
};

R.b63 = {
  decide: ['keep its data in the EU', 'delete chat logs after 90 days'],
  decode: 'One rule says where data may live, and one says how long it may be kept. What kind of controls are these?',
  rs: ['Data residency and retention policies'],
  why: 'Where data lives is residency and how long it is kept is retention. Both are data-governance controls.',
  no: [
    n('Prompt engineering', 'Prompt engineering is about writing better prompts, not about where data lives or how long it is kept.', 'the team was rewording prompts to get better answers'),
    n('Model distillation', 'Model distillation trains a smaller model and is not a data-governance control.', 'a cheaper student model had to copy a larger one'),
    n('Hyperparameter tuning', 'Hyperparameter tuning adjusts training settings and is not a data-governance control.', 'the team was searching for better learning settings'),
  ],
  rule: 'Residency = where the data lives. Retention = how long you keep it. Both are governance.',
};

R.b64 = {
  decide: ['automated checks', 'cost optimisation, security and service limits'],
  decode: 'A set of automatic best-practice checks across the whole account. Which service runs them?',
  rs: ['AWS Trusted Advisor'],
  why: 'Trusted Advisor checks the account against best practices across cost, security, reliability, performance and service quotas.',
  no: [
    n('AWS Artifact', 'Artifact serves AWS’s compliance reports and runs no checks on your account.', 'auditors needed AWS’s SOC or ISO reports'),
    n('Amazon Macie', 'Macie finds personal data in S3 and does not check cost or service limits.', 'a team had to discover personal data in buckets'),
    n('Amazon Transcribe', 'Transcribe turns speech into text and runs no account checks.', 'recorded calls had to be converted into text'),
  ],
  rule: 'Trusted Advisor = the best-practice checklist for your account.',
};

R.b65 = {
  decide: ['fine-tunes a foundation model on its own data', 'Amazon Bedrock'],
  decode: 'The company changes an existing model’s weights with its own data. Which scope is that?',
  rs: ['Scope 4: fine-tuned models'],
  why: 'Changing an existing FM’s weights with your own data is Scope 4.',
  no: [
    n('Scope 1: consumer app', 'Scope 1 is a public consumer service, and this company fine-tunes its own model.', 'staff used a free public chatbot'),
    n('Scope 2: enterprise app', 'Scope 2 is a bought SaaS product with GenAI built in, and this company fine-tunes its own model.', 'staff used a licensed SaaS product with a built-in AI assistant'),
    n('Scope 5: self-trained models', 'Scope 5 trains a model from scratch, while this company starts from an existing foundation model.', 'the company trained its own model from raw data'),
  ],
  rule: SCOPE_RULE,
  scene: SCOPES(3),
};

module.exports = R;
