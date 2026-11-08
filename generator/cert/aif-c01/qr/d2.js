// Domain 2: Fundamentals of generative AI. Question reels text; format and rules in ../question-reels-data.js.
// Sources: each question's own x text and topics.js (tokens-embeddings, model-types, fm-lifecycle, genai-tradeoffs,
// token-pricing, aws-genai-stack, agentic-ai). Prompt caching claims were checked against the Amazon Bedrock docs.
const n = (s, why, when) => ({ s, why, when });
const R = {};
const PRICE = (win, decide) => ({ type: 'contrast', fig: {
  a: { t: 'On-demand', rows: ['Billed per token used', 'Idle costs nothing', 'Taxi meter'] },
  b: { t: 'Provisioned', rows: ['Billed per hour reserved', 'Idle is still billed', 'Leased car'] },
  labels: ['you pay', 'when idle', 'picture'], win, decide } });
const LIFE = (ok) => ({ type: 'pipeline', fig: { steps: ['Select data and model', 'Pre-train', 'Fine-tune', 'Evaluate', 'Deploy', 'Feedback'], ok: [ok] } });

R.p11 = {
  decide: ['refund policy', 'how do I get my money back', 'matching by meaning'],
  decode: 'The two phrases share no words, yet they mean the same thing. The question asks what lets a search match meaning instead of spelling.',
  rs: ['Embeddings and vector similarity'],
  why: 'Embeddings place texts with similar meaning close together as vectors, so the two phrases match even though they share no words.',
  no: [
    n('Exact keyword matching', 'Keyword search needs shared words, and these two phrases share none.', 'users typed the exact words used in the document, such as an order number'),
    n('Raising max output tokens', 'Maximum output tokens limit how long a generated reply can be. They do not affect how search matches documents.', 'a generated answer was being cut off before it finished'),
    n('Lowering the temperature', 'Temperature controls how random generated wording is. It has no part in matching a query to documents.', 'you wanted a model to give more consistent wording from run to run'),
  ],
  rule: 'Tokens are what you pay for. Embeddings are meaning as coordinates. Chunks are bite-size pieces you can find.',
  scene: { type: 'pipeline', fig: { steps: ['User types: how do I get my money back', 'Query and documents become vectors', 'Nearby vectors = similar meaning', 'Returns the refund policy documents'], ok: [1, 2] } },
};

R.p12 = {
  decide: ['create product images from text descriptions'],
  decode: 'The output is a new picture generated from words. The question asks which model type is built to generate images.',
  rs: ['Diffusion model'],
  why: 'Diffusion models generate images by refining random noise step by step toward what the prompt describes.',
  no: [
    n('Regression model', 'A regression model predicts a number and cannot draw a picture.', 'the goal was to predict a price or a quantity from features'),
    n('Clustering model', 'A clustering model finds groups in existing data and creates no new image.', 'the goal was to group customers by behaviour with no labels'),
    n('Sentiment classifier', 'A sentiment classifier labels text as positive or negative. It does not generate images.', 'the goal was to tell whether reviews are positive or negative'),
  ],
  rule: 'Transformer = attention to every word at once. Diffusion = sculpt a picture out of static.',
};

R.p13 = {
  decide: ['massive unlabelled data', 'most compute-intensive'],
  decode: 'One stage learns general knowledge from enormous raw text and costs by far the most compute. Which lifecycle stage is it?',
  rs: ['Pre-training'],
  why: 'Pre-training learns general knowledge from enormous unlabelled corpora, and it costs by far the most compute of any stage.',
  no: [
    n('Fine-tuning', 'Fine-tuning uses a much smaller labelled set, so it needs far less compute.', 'a small labelled set was used to teach a task, format or tone'),
    n('Evaluation', 'Evaluation scores a model and does not train the base model at all.', 'the team was checking quality before release'),
    n('Deployment', 'Deployment serves the model to users and does not train it.', 'the finished model was being put in front of customers'),
  ],
  rule: 'Data → model → pre-train → fine-tune → evaluate → deploy → feedback. You usually join at step 4 or later.',
  scene: LIFE(1),
};

R.p14 = {
  decide: ['same question twice', 'two differently worded answers'],
  decode: 'The same input produced different outputs. The question asks which generative AI trait that shows.',
  rs: ['Nondeterminism'],
  why: 'Sampling-based generation can return different outputs for the same input. That is nondeterminism.',
  no: [
    n('Overfitting', 'Overfitting is a training problem: great on training data and poor on new data. It says nothing about two answers to one question.', 'a model scored 99% on training data but 70% on new data'),
    n('Data drift', 'Data drift is a change in production inputs over time, and here the input is the same question twice.', 'the questions customers ask slowly changed over months'),
    n('Underfitting', 'Underfitting is a model too simple to learn the pattern, which shows up as poor scores everywhere, not varied wording.', 'a model scored poorly on both training and new data'),
  ],
  rule: 'Pros: adaptable, conversational, creative. Cons: hallucinates, changes its answer, cannot explain itself.',
};

R.p15 = {
  decide: ['few hundred unpredictable requests a day', 'each user waits for the reply'],
  decode: 'Low, spiky, interactive traffic. The question asks which Bedrock price plan is cheapest for that shape.',
  rs: ['On-demand (pay per token)'],
  why: 'Low, spiky, interactive traffic suits paying per token: you pay only for the tokens you actually use.',
  no: [
    n('Provisioned, 6-month term', 'Provisioned Throughput bills by the hour whether used or not, and a few hundred requests a day leaves it idle.', 'traffic was steady and high and you needed guaranteed throughput'),
    n('Provisioned, no commitment', 'Provisioned Throughput with no commitment still bills by the hour while it sits idle.', 'steady, heavy traffic needed reserved capacity without a long contract'),
    n('Batch inference', 'Batch is cheaper per token but returns results later, which fails users waiting for a reply.', 'a large pile of requests could wait a day, such as summarising old tickets'),
  ],
  rule: 'On-demand = taxi meter. Provisioned throughput = leased car. Batch = freight train, cheap but slow.',
  scene: PRICE('a', 'Low, spiky traffic: pay per token'),
};

R.p16 = {
  decide: ['several providers', 'one API', 'without managing any infrastructure'],
  decode: 'Models from different providers behind a single API, and no servers to run. Which service is that?',
  rs: ['Amazon Bedrock'],
  why: 'Bedrock is serverless access to foundation models from Amazon and other providers through a single API.',
  no: [
    n('EC2, self-installed models', 'Amazon EC2 means running and patching servers yourself, which the team wants to avoid.', 'the team needed full control of the hardware and could carry the operations'),
    n('SageMaker Ground Truth', 'Ground Truth organises people to label training data. It does not serve models.', 'people were needed to label images before training'),
    n('Amazon Personalize', 'Personalize builds recommenders from interaction data and gives no access to foundation models.', 'the store wanted product recommendations from click history'),
  ],
  rule: 'Bedrock = rent a model by the token. SageMaker = run your own. JumpStart = SageMaker’s model shelf.',
};

R.p17 = {
  decide: ['standard way to connect', 'same integration works across different agents'],
  decode: 'One standard plug between agents and tools, reusable by any agent. Which protocol is that?',
  rs: ['Model Context Protocol (MCP)'],
  why: 'MCP is an open protocol that standardises how agents reach external tools and data, so one integration works across agents.',
  no: [
    n('RLHF', 'RLHF is a method for tuning a model with human feedback, and it connects nothing to tools.', 'a model was being tuned to prefer answers people rated highly'),
    n('BLEU', 'BLEU is a metric for scoring translations, not a way to connect agents to tools.', 'you were scoring machine translation against reference translations'),
    n('Chain-of-thought prompting', 'Chain-of-thought is a prompting technique that asks for step-by-step reasoning. It is not an integration standard.', 'you wanted the model to show its reasoning step by step'),
  ],
  rule: 'Agent = model + tools + loop + memory. MCP = USB for tools.',
};

R.p31 = {
  decide: ['40 internal REST APIs and Lambda functions', 'one standard tool interface', 'without custom integration code per agent'],
  decode: 'Many existing APIs have to become tools that every agent can discover and call the same way. Which approach does that?',
  rs: ['MCP tools via AgentCore Gateway'],
  why: 'MCP is the standard plug between agents and tools, and AgentCore Gateway turns existing APIs and Lambda functions into MCP tools that any agent can use.',
  no: [
    n('Paste API docs into prompts', 'Pasting documentation into every system prompt costs tokens and gives the agent no callable interface.', 'a single small API needed a short instruction for one agent'),
    n('Fine-tune on API specs', 'Fine-tuning on specifications does not let an agent call anything. It changes the model, not the tools.', 'you wanted the model to learn a house style or format'),
    n('Stored prompt list', 'A stored prompt is only text, so an agent still cannot call the APIs through it.', 'you needed to version and reuse prompt templates across applications'),
  ],
  rule: 'MCP = the standard plug. Gateway turns your APIs into tools any agent can use.',
};

R.p32 = {
  decide: ['about 30 tool calls', 'every raw tool result'],
  decode: 'The context grows with every step until the instructions get buried. The question asks how to control what goes into the window.',
  rs: ['Summarise history, send only what is needed'],
  why: 'This is context engineering: curate what goes into the window each step, so the model sees summaries and what the current step needs.',
  no: [
    n('Larger context window', 'A bigger window still grows cost and latency with every call and buries the instructions even deeper.', 'one long document had to be read in a single pass'),
    n('Raise the temperature', 'Temperature adds randomness to the wording, and the problem here is an overloaded context.', 'you wanted more varied, creative output'),
    n('Fine-tune on past research', 'Fine-tuning does not shrink what is sent to the model on each step.', 'the agent needed a consistent tone or output format learned from examples'),
  ],
  rule: 'Context engineering = packing the model’s suitcase well: only what this step needs.',
};

R.p33 = {
  decide: ['same five steps in the same order', 'MOST predictable and cost-effective'],
  decode: 'The path never changes, so nothing needs deciding at run time. Which design is cheapest and behaves the same every time?',
  rs: ['A fixed workflow, model only for extraction'],
  why: 'When the steps are known and never change, a plain workflow is cheaper and behaves the same every time. Use a model only where judgement is needed, here the extraction.',
  no: [
    n('Autonomous agent', 'An agent deciding which steps to run adds cost and variation when the steps are already known.', 'the path was not known in advance and depended on what each case contained'),
    n('Multi-agent with supervisor', 'A supervisor assigning fixed steps adds model calls and cost for no benefit.', 'many different specialist tasks had to be coordinated and the plan varied'),
    n('One model, all five steps', 'One big prompt for all five steps pays for a model on steps plain code does exactly, and results can vary.', 'every step needed judgement on messy language'),
  ],
  rule: 'Known steps = workflow. Unknown path = agent. Use a model only where judgement is needed.',
  scene: { type: 'contrast', fig: {
    a: { t: 'Fixed workflow', rows: ['Same steps every time', 'Cheap and predictable', 'Known path'] },
    b: { t: 'Agent', rows: ['Decides steps at run time', 'Costs more, can vary', 'Unknown path'] },
    labels: ['how it runs', 'cost', 'use when'], win: 'a', decide: 'Same steps every time: use a workflow' } },
};

R.p38 = {
  decide: ['same 8,000-token system prompt', 'start of every request', 'prompt caching'],
  decode: 'A large stable prefix repeats and only the user question changes. The question asks which statement about prompt caching is true.',
  rs: ['Same prefix is read cheaper and faster'],
  why: 'Prompt caching reuses a stable prefix marked with cache checkpoints. Matching requests read it at a lower price and latency, and the model still writes a fresh answer.',
  no: [
    n('It stores whole answers', 'Prompt caching is not an answer cache, so the model is still called for every question.', 'a system returned a saved answer for an identical repeated question'),
    n('Caches text anywhere', 'The cached prefix must match exactly from the start of the prompt, not appear anywhere in it.', 'the repeated text sat at the very start of every prompt'),
    n('Every model, never expires', 'Only supported models offer caching, and entries expire after a few minutes without a hit.', 'the model was on the supported list and requests kept arriving within minutes'),
  ],
  rule: 'Cache the front, not the answer: a repeated prefix is cheaper and faster, and the answer is still fresh.',
};

R.p39 = {
  decide: ['email alert', 'before its monthly Amazon Bedrock spend passes $2,000'],
  decode: 'The team wants a warning about spend before it crosses a limit. Which service sets a threshold and notifies?',
  rs: ['AWS Budgets'],
  why: 'Budgets sets a spending limit and alerts you as you approach or exceed it, for example by email.',
  no: [
    n('AWS Cost Explorer', 'Cost Explorer analyses and forecasts past spend, but it is not the alert that fires at a limit.', 'finance wanted to chart last quarter’s costs by service'),
    n('AWS Trusted Advisor', 'Trusted Advisor gives best-practice checks and does not alert on a spend threshold.', 'the team wanted a checklist of cost, security and performance recommendations'),
    n('AWS Config', 'AWS Config tracks resource configuration and compliance, not spending.', 'auditors wanted the history of a resource’s settings'),
  ],
  rule: 'Budgets = the alarm at a limit. Cost Explorer = the chart of what you spent.',
};

R.p40 = {
  decide: ['no coding skills', 'plain English', 'build dashboards', 'automate a weekly report'],
  decode: 'A business user, not a developer, wants to ask questions of data, build dashboards and automate work. Which offering is for that person?',
  rs: ['Amazon Quick'],
  why: 'Amazon Quick is the AI workspace for business users: they ask questions of their data, build dashboards and automate work without code.',
  no: [
    n('Kiro', 'Kiro is an agentic coding IDE for developers, and this analyst does not code.', 'a developer wanted an AI IDE to turn a specification into code'),
    n('Strands Agents', 'Strands Agents is an SDK for writing agents in code, which a non-coder cannot use.', 'a developer wanted to build an agent in a few lines of Python'),
    n('SageMaker JumpStart', 'JumpStart deploys pre-trained models for ML teams, not a workspace for business users.', 'an ML team wanted to deploy an open-source model in a few clicks'),
  ],
  rule: 'Analyst → Quick. App developer → Kiro. Agent in code → Strands. Production → AgentCore.',
};

R.p41 = {
  decide: ['IDE', 'written specification'],
  decode: 'A developer wants an IDE where agents work from a written spec to produce code, tests and docs. Which AWS tool is that?',
  rs: ['Kiro'],
  why: 'Kiro is AWS’s agentic IDE that works from specifications, producing code, tests and documentation.',
  no: [
    n('Strands Agents', 'Strands Agents is a library for building your own agent, not an IDE that writes the service.', 'a developer wanted to build a custom agent in Python'),
    n('AgentCore Runtime', 'AgentCore Runtime hosts agents in production and is not a place to write code.', 'a finished agent needed a secure place to run at scale'),
    n('Amazon Quick', 'Quick is for business users rather than software development.', 'an analyst wanted to ask questions of sales data in plain English'),
  ],
  rule: 'Kiro = the developer’s agentic IDE, working from specs.',
};

R.p42 = {
  decide: ['assess, migrate and modernise', 'legacy .NET and mainframe applications'],
  decode: 'Hundreds of old applications need assessing, migrating and modernising with agents. Which AWS service is built for that?',
  rs: ['AWS Transform'],
  why: 'AWS Transform uses agents for migration and modernisation work, such as .NET, mainframe and VMware.',
  no: [
    n('Amazon Quick', 'Quick is a workspace for business users, not a migration service.', 'analysts wanted to ask questions of their data and build dashboards'),
    n('AWS Glue DataBrew', 'DataBrew prepares data for analysis and does not migrate applications.', 'a team needed to clean and normalise data without code'),
    n('Bedrock Knowledge Bases', 'Knowledge Bases provides managed RAG over documents, not application modernisation.', 'an assistant had to answer from the company’s documents with citations'),
  ],
  rule: 'Transform = agents that migrate and modernise: .NET, mainframe, VMware.',
};

R.p52 = {
  decide: ['store each user’s conversation history', 'any scale', 'no servers to manage'],
  decode: 'The agent needs somewhere to keep each user’s history and look it up fast by user or session, with no servers. Which service?',
  rs: ['Amazon DynamoDB'],
  why: 'DynamoDB is a serverless key-value store with fast lookups by user or session ID, at any scale.',
  no: [
    n('Amazon Redshift', 'Redshift is a data warehouse for analytics queries, not a fast per-session lookup store.', 'analysts needed to run large reporting queries over history'),
    n('Amazon S3 Glacier', 'Glacier is archive storage with retrieval delays, too slow for continuing a chat.', 'old logs had to be kept cheaply for years and rarely read'),
    n('Amazon EMR', 'Amazon EMR runs big-data processing clusters, and the team wants no servers to manage.', 'a team needed to process huge datasets with Spark on clusters'),
  ],
  rule: 'Chat memory = a fast serverless key-value store. DynamoDB looks up by user or session ID.',
};

R.a14 = {
  decide: ['What is a token'],
  decode: 'The word comes up in prices and limits. The question asks what a token actually is for an LLM.',
  rs: ['A piece of text the model processes, billed by'],
  why: 'LLMs read and write tokens, which are sub-word pieces of text, and Bedrock on-demand pricing counts input and output tokens.',
  no: [
    n('An API key', 'A credential that authenticates requests is a key, and a token here is a piece of text.', 'the question asked how a request proves who sent it'),
    n('One complete sentence', 'A token is usually part of a word, so one sentence is many tokens, not one.', 'the question asked about the length of a whole sentence of input'),
    n('Vector database entry', 'An index entry in a vector database stores an embedding, not a piece of text the model reads.', 'the question asked how a search store keeps embeddings'),
  ],
  rule: 'Tokens are what you pay for. Embeddings are meaning as coordinates.',
};

R.a15 = {
  decide: ['split into chunks', 'before creating embeddings', 'RAG application'],
  decode: 'Whole manuals are too big to hand to a model. The question asks why we cut documents into pieces first.',
  rs: ['Retrieval returns small, relevant passages'],
  why: 'Chunking lets the search return the one relevant passage instead of a whole manual, keeping prompts focused and inside the context window.',
  no: [
    n('To encrypt the documents', 'Splitting text into chunks does nothing to protect it. Encryption is a separate control.', 'the question asked how to protect documents at rest'),
    n('To cut pre-training time', 'Chunking happens in the retrieval pipeline and has nothing to do with the foundation model’s pre-training.', 'the question asked how a model is trained on large text'),
    n('Embedding needs numbers', 'Embedding models take text as input and produce the numbers, so chunks are not made for that.', 'the question asked what an embedding model returns'),
  ],
  rule: 'Chunks are bite-size pieces you can find. Small, relevant passages beat whole manuals.',
  scene: { type: 'pipeline', fig: { steps: ['Long document', 'Split into chunks', 'Embed each chunk', 'Retrieve the relevant chunk'], ok: [1, 3] } },
};

R.a16 = {
  decide: ['weigh how strongly each word', 'every other word'],
  decode: 'Every word looks at every other word and decides how much it matters. Which transformer mechanism does that?',
  rs: ['Self-attention'],
  why: 'Self-attention is the core of the transformer: each word weighs how strongly it relates to every other word in the passage.',
  no: [
    n('Convolutional pooling', 'Pooling belongs to convolutional networks and does not weigh word-to-word relationships.', 'the question was about shrinking feature maps in an image network'),
    n('k-means clustering', 'k-means is a clustering algorithm for grouping data, not a transformer mechanism.', 'the question was about grouping unlabelled customers'),
    n('Gradient boosting', 'Gradient boosting is a tree ensemble method for tables, not a transformer mechanism.', 'the question was about a tree model on tabular data'),
  ],
  rule: 'Transformer = attention to every word at once. Diffusion = sculpt a picture out of static.',
};

R.a17 = {
  decide: ['questions about photos they upload'],
  decode: 'The app must look at a picture and answer in words. Which model capability handles both?',
  rs: ['Multimodal input (image and text)'],
  why: 'Understanding an image and answering in text needs a multimodal model that accepts both.',
  no: [
    n('A text-only language model', 'A text-only model cannot see the photo, so it cannot answer questions about it.', 'every input was written text with no images'),
    n('An image diffusion model', 'Diffusion models generate images rather than reading them.', 'the app had to draw a new picture from a text description'),
    n('A regression model', 'A regression model predicts numbers, and answering questions about a photo needs more than that.', 'the app had to predict a number such as a price'),
  ],
  rule: 'Sees and talks = multimodal. Draws from words = diffusion. Reads and writes text = LLM.',
};

R.a18 = {
  decide: ['thumbs-up and thumbs-down ratings', 'deployed FM application'],
  decode: 'Users’ signals are collected after release to improve future versions. Which lifecycle stage is that?',
  rs: ['Feedback'],
  why: 'Collecting user signals after deployment to improve the model is the feedback stage, the last step of the lifecycle.',
  no: [
    n('Pre-training', 'Pre-training happens before deployment, on enormous unlabelled data.', 'a model was learning general knowledge from a huge text corpus'),
    n('Model selection', 'Model selection happens before deployment, when you choose which model to use.', 'the team was comparing candidate models before building'),
    n('Tokenisation', 'Tokenisation is text processing, not the collection of user ratings.', 'the question was about splitting text into pieces for the model'),
  ],
  rule: 'Data → model → pre-train → fine-tune → evaluate → deploy → feedback.',
  scene: LIFE(5),
};

R.a19 = {
  decide: ['confidently cites a return policy', 'does not have'],
  decode: 'The chatbot sounds sure of itself and is wrong. What do we call fluent, confident, false output?',
  rs: ['Hallucination'],
  why: 'Fluent, confident and false is hallucination: the model makes up a policy that does not exist.',
  no: [
    n('Data drift', 'Data drift is a change in production input data over time, not an invented fact.', 'the types of questions customers ask slowly changed over months'),
    n('Overfitting', 'Overfitting is a training problem of memorising the training set, not an invented answer.', 'a model scored 99% on training data but 70% on new data'),
    n('Prompt caching', 'Prompt caching is a cost and latency feature and has nothing to do with false statements.', 'a repeated long prompt prefix was costing too much'),
  ],
  rule: 'Pros: adaptable, conversational, creative. Cons: hallucinates, changes its answer, cannot explain itself.',
};

R.a20 = {
  decide: ['advantages of generative AI', 'Select TWO'],
  decode: 'The other options are its known weaknesses. Choose the two real strengths.',
  rs: ['Adapts to many tasks', 'Natural conversation'],
  why: [
    'A foundation model adapts to many tasks without task-specific training, which is a core advantage.',
    'Generative AI can hold natural, conversational exchanges.',
  ],
  no: [
    n('Always deterministic', 'Generative output is nondeterministic, so the same prompt can give different answers.', 'a fixed rule produced the exact same result every time'),
    n('Fully explainable decisions', 'Large models are hard to interpret, so their decisions are not fully explainable.', 'a single shallow decision tree was used and each split could be read'),
    n('Never inaccurate', 'Generative models can hallucinate, so they do produce inaccurate content.', 'answers came from a table of approved facts and nothing else'),
  ],
  rule: 'Pros: adaptable, conversational, creative. Cons: hallucinates, changes its answer, cannot explain itself.',
};

R.a21 = {
  decide: ['real-time voice assistant', 'weigh most heavily'],
  decode: 'In a spoken conversation, a slow reply feels broken. Which model factor matters most?',
  rs: ['Latency'],
  why: 'A voice conversation feels broken if replies lag, so latency dominates the choice.',
  no: [
    n('Amount of training data', 'More training data does not guarantee a fast reply or a good fit for voice.', 'the question was about how broad the model’s knowledge is'),
    n('Published parameter count', 'A parameter count does not guarantee speed, and bigger models are often slower.', 'the question was about a rough measure of model size'),
    n('Image generation ability', 'Generating images is irrelevant to a voice assistant.', 'the app had to create pictures from descriptions'),
  ],
  rule: 'Match the model to the job: voice needs speed, so weigh latency first.',
};

R.a22 = {
  decide: ['on-demand pricing', 'text model usage'],
  decode: 'On-demand is pay-as-you-go. The question asks what unit the meter counts.',
  rs: ['Per input and output token'],
  why: 'On-demand Bedrock bills for the input and output tokens processed, so you pay for what you actually use.',
  no: [
    n('Per hour per instance', 'Hourly charges apply to Provisioned Throughput, not on-demand.', 'capacity was reserved for steady, heavy traffic'),
    n('Per named user seat', 'Bedrock has no named-user seat pricing for on-demand text usage.', 'a business tool billed each analyst a fixed monthly licence'),
    n('A flat monthly fee', 'On-demand has no flat fee, because the bill moves with tokens used.', 'a subscription covered unlimited use for a set price'),
  ],
  rule: 'On-demand = taxi meter, counting tokens in and tokens out.',
  scene: PRICE('a', 'On-demand: pay per token processed'),
};

R.a23 = {
  decide: ['same 20-page policy document', 'opening of every request', 'cost and latency'],
  decode: 'A large identical block starts every request. Which feature avoids reprocessing it at full cost each time?',
  rs: ['Prompt caching'],
  why: 'Prompt caching reuses a repeated prompt prefix, so the opening policy document is not reprocessed at full cost and delay on every request.',
  no: [
    n('Raising the temperature', 'Temperature changes how random the wording is and does not touch input cost.', 'you wanted more creative, varied text'),
    n('More max output tokens', 'Raising the output limit allows longer replies, which can raise cost, and it does nothing for a repeated input.', 'replies were being cut off before they finished'),
    n('A larger model', 'A larger model costs more per token, so cost would go up, not down.', 'answers needed deeper reasoning that a smaller model could not give'),
  ],
  rule: 'Cache the front, not the answer: a repeated prefix is cheaper and faster.',
};

R.a24 = {
  decide: ['steady, high-volume traffic', 'customised model', 'guaranteed throughput'],
  decode: 'Heavy steady use of a custom model, with throughput that must be guaranteed. What do you buy for that?',
  rs: ['Provisioned Throughput'],
  why: 'Provisioned Throughput reserves model capacity for consistent, high-volume Bedrock traffic with guaranteed throughput, for base or customised models.',
  no: [
    n('EC2 Reserved Instances', 'EC2 Reserved Instances discount servers and do not apply to Bedrock model capacity.', 'the company ran its own model on EC2 servers all year'),
    n('Ground Truth labelling hours', 'Ground Truth labelling hours buy people to label data, not model capacity.', 'people were needed to label training images'),
    n('An AWS Support plan', 'A support plan buys help from AWS, not throughput.', 'the company wanted faster access to AWS engineers when something broke'),
  ],
  rule: 'On-demand = taxi meter. Provisioned throughput = leased car.',
  scene: PRICE('b', 'Steady, high volume: reserve capacity'),
};

R.a25 = {
  decide: ['open-source pre-trained model', 'SageMaker endpoint', 'minimal setup'],
  decode: 'The team wants a ready-made open model on its own SageMaker endpoint with very little work. Which feature is the model shelf?',
  rs: ['Amazon SageMaker JumpStart'],
  why: 'JumpStart is SageMaker’s hub of pre-trained models and solution templates, deployable in a few clicks.',
  no: [
    n('Amazon Lex', 'Amazon Lex builds chatbots and does not deploy open-source models.', 'a team wanted a chatbot that understands intents'),
    n('AWS Artifact', 'Artifact hosts AWS compliance reports and does not deploy models.', 'auditors asked for AWS’s SOC or ISO reports'),
    n('Amazon Polly', 'Polly is text-to-speech and does not deploy models.', 'an app needed a natural voice to read text aloud'),
  ],
  rule: 'JumpStart = SageMaker’s model shelf. Bedrock = rent a model by the token.',
};

R.a26 = {
  decide: ['used to train the underlying foundation models'],
  decode: 'A security lead worries that prompts and answers leak into model training. What does Bedrock actually do?',
  rs: ['No: not used to train base models'],
  why: 'Bedrock keeps customer prompts and outputs out of base-model training and does not share them with model providers.',
  no: [
    n('Yes, shared for training', 'Bedrock does not share prompts or responses with model providers for training.', 'a free consumer service said it may use chats to improve its models'),
    n('Yes, unless you opt out', 'There is no setting for the customer to opt out of, because nothing is used for training.', 'a service defaulted to training and offered a switch to turn it off'),
    n('Only Amazon models train', 'Bedrock does not use prompts for training even for Amazon’s own models.', 'the question asked which vendor’s models get trained on customer data'),
  ],
  rule: 'Your prompts and answers in Bedrock stay yours: not used to train base models, not shared with providers.',
};

R.a27 = {
  decide: ['managed runtime', 'memory, identity, a tool gateway and observability', 'running AI agents securely at scale'],
  decode: 'A managed home for production agents, with memory, identity, tools and monitoring built in. Which service?',
  rs: ['Amazon Bedrock AgentCore'],
  why: 'AgentCore is AWS’s managed platform for deploying and operating agents: Runtime, Memory, Gateway, Identity, Policy and Observability.',
  no: [
    n('Amazon Lex', 'Amazon Lex builds intent-based chatbots and is not a runtime for agents.', 'a team wanted a conversational bot that maps requests to intents'),
    n('AWS Glue', 'Glue is data integration for moving and preparing data, not an agent runtime.', 'a team needed ETL jobs to move data between stores'),
    n('Amazon Personalize', 'Personalize makes recommendations and does not host agents.', 'a store wanted product recommendations from click history'),
  ],
  rule: 'AgentCore = where agents live in production: runtime, memory, gateway, identity, observability.',
};

R.a28 = {
  decide: ['best fits an AI agent'],
  decode: 'An agent does more than answer: it chooses, acts and checks in a loop. Pick the description that acts.',
  rs: ['Model plans, calls tools, acts in steps'],
  why: 'An agent reasons, chooses tools, acts and observes in a loop toward a goal.',
  no: [
    n('A dashboard of metrics', 'A dashboard only displays model metrics and takes no action on its own.', 'the question described charts of accuracy and latency'),
    n('A human labelling workforce', 'A labelling workforce is people tagging data, not a model that plans and acts.', 'people were needed to tag training images'),
    n('A static FAQ page', 'A page generated once by a model does not act or adapt, so it is not an agent.', 'the content was written once and never changed'),
  ],
  rule: 'Agent = model + tools + loop + memory.',
};

R.a29 = {
  decide: ['supervisor agent assigns research', 'drafting to another', 'fact-checking to a third'],
  decode: 'One coordinator hands pieces of the work to specialist agents. Which pattern has that shape?',
  rs: ['Multi-agent orchestration with a supervisor'],
  why: 'A coordinating agent delegating to specialist agents is the supervisor multi-agent pattern.',
  no: [
    n('Few-shot prompting', 'Few-shot prompting puts examples in a prompt and does not coordinate agents.', 'a prompt carried three worked examples before the real question'),
    n('Model distillation', 'Distillation trains a smaller model from a larger one and does not split work among agents.', 'a smaller, cheaper model had to copy a larger one’s behaviour'),
    n('Batch inference', 'Batch inference is an offline mode for scoring many records, not a way to assign tasks to agents.', 'millions of records had to be scored overnight'),
  ],
  rule: 'Supervisor agent = the manager who hands tasks to specialist agents.',
};

R.b14 = {
  decide: ['What is an embedding'],
  decode: 'Embeddings power semantic search. The question asks what one actually is.',
  rs: ['A numeric vector for the meaning of text'],
  why: 'An embedding maps meaning to coordinates, so similar items sit close together. That powers semantic search and RAG.',
  no: [
    n('A compressed archive', 'An embedding is not compression of a file. It is a vector that represents meaning.', 'the question asked how to shrink a document for storage'),
    n('An encryption key', 'Keys protect data, and an embedding does not protect anything.', 'the question asked how to lock a dataset'),
    n('A one-paragraph summary', 'A summary is readable text, while an embedding is a list of numbers.', 'the question asked how to shorten a document into a paragraph'),
  ],
  rule: 'Tokens are what you pay for. Embeddings are meaning as coordinates.',
};

R.b15 = {
  decide: ['Japanese costs more than an English prompt', 'same meaning'],
  decode: 'The same meaning costs more in Japanese. Since price follows tokens, what changes?',
  rs: ['The Japanese text becomes more tokens'],
  why: 'Cost follows token count, and tokenisers often split non-English text into more tokens, so the same meaning costs more.',
  no: [
    n('A non-English surcharge', 'Bedrock charges no language surcharge, so the extra cost comes from the token count.', 'a provider listed a fixed fee for each additional language'),
    n('A higher temperature', 'Temperature changes randomness, not the price of a request.', 'you wanted more varied wording'),
    n('Charged per character', 'Bedrock bills per token, not per character.', 'a service billed by characters of text submitted'),
  ],
  rule: 'Tokens are what you pay for. More tokens, more cost.',
};

R.b16 = {
  decide: ['best describes a foundation model'],
  decode: 'The name says foundation: a broad base that can be adapted to many jobs.',
  rs: ['Large, broadly pre-trained, adaptable'],
  why: 'Broad pre-training plus adaptability to many downstream tasks is what makes a model foundational.',
  no: [
    n('A small single-task model', 'A model trained for exactly one task is task-specific, not foundational.', 'a small model was built only to flag spam'),
    n('A hand-written rules engine', 'A rules engine is written by people and does not learn from data.', 'every decision came from a fixed list of if-then rules'),
    n('Database of approved answers', 'A database of answers looks things up and does not generate or adapt.', 'the system only returned stored, approved replies'),
  ],
  rule: 'Foundation model = pre-trained once on broad data, adapted to many tasks.',
};

R.b17 = {
  decide: ['How do diffusion models generate images'],
  decode: 'Diffusion builds a picture by repeatedly cleaning up noise. The question asks which description matches.',
  rs: ['Start from noise, remove it step by step'],
  why: 'Diffusion is iterative denoising: it starts from random noise and removes it step by step, guided by the text prompt.',
  no: [
    n('Fetch a stock photo', 'Diffusion creates a new image and does not search a database of stock photos.', 'a system returned the nearest existing image from a library'),
    n('Predict pixels by RL', 'Reinforcement learning is a reward-based method and is not how diffusion produces an image.', 'an agent learned a game by earning points'),
    n('Cluster images and average', 'Diffusion does not cluster and average existing images.', 'images were being grouped by visual similarity'),
  ],
  rule: 'Diffusion = sculpt a picture out of static.',
  scene: { type: 'pipeline', fig: { steps: ['Random noise', 'Remove a little noise, guided by the prompt', 'Repeat many steps', 'A clear new image'], ok: [1, 2] } },
};

R.b18 = {
  decide: ['After fine-tuning a model', 'before deployment'],
  decode: 'The tuned model has not met users yet. What must happen before it ships?',
  rs: ['Evaluation'],
  why: 'You evaluate the tuned model against your criteria before putting it in front of users.',
  no: [
    n('Pre-training again', 'Pre-training again would repeat the most expensive stage, and it is not the next step after tuning.', 'a whole new base model was being built from raw text'),
    n('Deleting the training data', 'Deleting the training data removes your ability to check or repeat the work, and it is not a gate before release.', 'a retention policy required old datasets to be removed'),
    n('Training a new tokeniser', 'A new tokeniser would change how text is split and would break the tuned model, so it is not a release step.', 'a new model was being designed from scratch for a new language'),
  ],
  rule: 'Fine-tune, then evaluate, then deploy.',
  scene: LIFE(3),
};

R.b19 = {
  decide: ['hard to explain', 'a particular answer'],
  decode: 'There is no readable chain of rules inside a huge neural network. Why is explanation hard?',
  rs: ['Billions of learned parameters'],
  why: 'Behaviour emerges from billions of learned parameters, and there is no readable rule path, so interpretability is a known limitation.',
  no: [
    n('Its logs are encrypted', 'Encryption of logs has nothing to do with whether the model’s behaviour can be explained.', 'the question asked how model logs are protected'),
    n('LLMs are rule-based', 'LLMs learn from data and are not rule-based, so there are no hand-written rules to read.', 'a system applied fixed if-then rules that auditors could read'),
    n('Temperature hides reasoning', 'Temperature changes randomness and does not hide reasoning.', 'you wanted more or less random wording'),
  ],
  rule: 'Cons: hallucinates, changes its answer, cannot explain itself.',
};

R.b20 = {
  decide: ['business metric', 'GenAI shopping assistant'],
  decode: 'A business metric measures value to the company, not the quality of the text.',
  rs: ['Conversion rate'],
  why: 'Conversion rate measures business value directly: how many shoppers go on to buy.',
  no: [
    n('BLEU score', 'BLEU scores how close a translation is to a reference, which is a model-quality metric.', 'you were scoring machine translation against reference translations'),
    n('Perplexity', 'Perplexity measures how well a language model predicts text, so it is a model-quality metric.', 'you were comparing how well two language models predict held-out text'),
    n('Embedding dimension', 'Embedding dimension is a technical property of the vectors, not a business result.', 'you were sizing a vector store for the embeddings'),
  ],
  rule: 'Business metric = value to the company (conversion). BLEU and perplexity = model quality.',
};

R.b21 = {
  decide: ['disadvantages of generative AI', 'Select TWO'],
  decode: 'The other three options are its strengths. Find the two weaknesses.',
  rs: ['Hallucinations', 'Nondeterministic outputs'],
  why: [
    'Hallucination is a named disadvantage: the model can state false things with confidence.',
    'Nondeterministic outputs are a disadvantage: the same prompt can return different answers.',
  ],
  no: [
    n('Generating new content', 'Creating new content is the core advantage of generative AI, not a weakness.', 'the question asked for something a model cannot do'),
    n('Conversational capability', 'Natural conversation is an advantage of generative AI.', 'the question asked for a limitation of chatbots'),
    n('Adaptability across tasks', 'Adapting to many tasks without task-specific training is an advantage.', 'a model could do exactly one task and nothing else'),
  ],
  rule: 'Cons: hallucinates, changes its answer, cannot explain itself.',
};

R.b22 = {
  decide: ['2 million support tickets once a quarter', 'nobody waits on individual results'],
  decode: 'A large job, run rarely, with no one waiting. Which Bedrock option is cheapest for that?',
  rs: ['Batch inference'],
  why: 'Large offline jobs suit batch inference, which is priced below on-demand for supported models.',
  no: [
    n('On-demand, one at a time', 'On-demand calls cost more per token than batch for a job nobody is waiting on.', 'each user waited for an instant reply in an app'),
    n('A year of reserved capacity', 'A year of reserved capacity for a job that runs once a quarter wastes money while it sits idle.', 'steady, heavy traffic arrived all year'),
    n('Real-time SageMaker endpoint', 'A real-time endpoint is built for interactive traffic and bills while it runs.', 'customers needed answers in milliseconds'),
  ],
  rule: 'On-demand = taxi meter. Provisioned throughput = leased car. Batch = freight train, cheap but slow.',
};

R.b23 = {
  decide: ['lowers the on-demand cost of each request'],
  decode: 'On-demand cost is tokens in plus tokens out. Which change cuts tokens?',
  rs: ['Shorten prompts and cap response length'],
  why: 'On-demand cost is the tokens in plus the tokens out, so fewer tokens means a lower cost.',
  no: [
    n('Raise the temperature', 'Temperature changes randomness and does not change the price.', 'you wanted more varied wording'),
    n('Switch to a larger model', 'A larger model costs more per token, so the bill goes up.', 'the answers needed deeper reasoning'),
    n('More few-shot examples', 'More examples add input tokens to every prompt, which raises the cost.', 'the model kept getting the format wrong and needed worked examples'),
  ],
  rule: 'Tokens are what you pay for: fewer tokens in and out, lower cost.',
};

R.b24 = {
  decide: ['steady, high-volume traffic', 'guaranteed throughput', 'predictable cost'],
  decode: 'Heavy, steady use with a guarantee and a predictable bill. Which Bedrock plan reserves capacity?',
  rs: ['Provisioned Throughput'],
  why: 'Provisioned Throughput reserves capacity for consistent, high-volume use, so throughput is guaranteed and the cost is predictable.',
  no: [
    n('On-demand', 'On-demand can be throttled at peak and is metered per token, so neither throughput nor the bill is fixed.', 'traffic was low, spiky and interactive'),
    n('Batch inference', 'Batch inference is offline, so it cannot give guaranteed low-delay throughput to a live app.', 'a large pile of records could wait a day'),
    n('The Bedrock playground', 'The playground is for experiments, not for production traffic.', 'a developer was trying out prompts and models'),
  ],
  rule: 'On-demand = taxi meter. Provisioned throughput = leased car.',
  scene: PRICE('b', 'Steady, high volume: reserve capacity'),
};

R.b25 = {
  decide: ['no coding skills', 'chat with company data', 'automate routine workflows'],
  decode: 'Business analysts, not engineers, want an AI workspace for their data and routine work. Which AWS offering?',
  rs: ['Amazon Quick'],
  why: 'Amazon Quick is the business-user AI workspace: agents, research, business intelligence and automation, with no code needed.',
  no: [
    n('SageMaker AI training jobs', 'Training jobs need ML engineers to build and run models, not business analysts.', 'an ML team had to train its own model on a large dataset'),
    n('Strands Agents SDK', 'The Strands SDK is for developers writing agents in code.', 'a developer wanted to build an agent in Python'),
    n('AWS Glue', 'Glue is data integration for moving and preparing data, not a workspace to chat with it.', 'engineers needed an ETL job to move data between stores'),
  ],
  rule: 'Who uses what: business analyst → Quick. Developer app → Kiro. Agent in code → Strands.',
};

R.b26 = {
  decide: ['open-source SDK', 'a few lines of Python', 'letting the model drive tool selection'],
  decode: 'Developers want a small code library for agents in which the model picks the tools. Which one?',
  rs: ['Strands Agents'],
  why: 'Strands Agents is AWS’s open-source, model-driven SDK for building agents in a few lines of code.',
  no: [
    n('Amazon Polly', 'Polly is text-to-speech and does not build agents.', 'an app needed a natural voice to read text aloud'),
    n('AWS Artifact', 'Artifact hosts compliance reports and does not build agents.', 'auditors wanted AWS’s SOC or ISO reports'),
    n('Amazon Inspector', 'Inspector scans software for vulnerabilities and does not build agents.', 'a team needed to scan container images for known CVEs'),
  ],
  rule: 'Strands = the open-source kit for writing an agent in code.',
};

R.b27 = {
  decide: ['AI-powered IDE', 'specifications into working code'],
  decode: 'A developer wants an IDE in which agents work from a written spec. Which AWS tool?',
  rs: ['Kiro'],
  why: 'Kiro is AWS’s agentic IDE, built around spec-driven development: agents turn a written specification into working code.',
  no: [
    n('Amazon Lex', 'Amazon Lex builds chatbots and is not an IDE for writing code.', 'a team wanted a chatbot that understands intents'),
    n('AWS Config', 'Config tracks resource configuration and compliance, not code.', 'auditors wanted the history of a resource’s settings'),
    n('Amazon Macie', 'Macie finds sensitive data in S3, and it does not write software.', 'a team needed to discover personal data in buckets'),
  ],
  rule: 'Kiro = the developer’s agentic IDE, working from specs.',
};

R.b28 = {
  decide: ['context engineering'],
  decode: 'The model sees only a limited window of text. Context engineering decides what goes into it.',
  rs: ['Choosing what goes into the context each step'],
  why: 'Context engineering curates what the model sees in its limited window: the instructions, retrieved data, tool results and history for each step.',
  no: [
    n('Designing GPU racks', 'Context engineering is about prompt contents, not data-centre hardware.', 'the question was about cooling and power for a server room'),
    n('Labelling training data', 'Labelling prepares training data, and context engineering happens at run time.', 'people were tagging images before training'),
    n('Training an embedding model', 'Training an embedding model is a model-building job, not curating the prompt.', 'the team was building its own model for search vectors'),
  ],
  rule: 'Context engineering = packing the model’s suitcase well.',
};

R.b29 = {
  decide: ['remember a customer’s preferences across sessions', 'weeks apart'],
  decode: 'Nothing carries over between conversations unless it is stored. Which capability persists preferences?',
  rs: ['Long-term memory, AgentCore Memory'],
  why: 'Remembering across sessions requires persistent long-term memory, such as Amazon Bedrock AgentCore Memory.',
  no: [
    n('A higher temperature', 'Temperature makes wording more random and stores nothing between conversations.', 'you wanted more varied, creative replies'),
    n('A longer maximum output', 'A longer output limit lets one reply run longer and saves nothing for next time.', 'a reply was being cut off before it finished'),
    n('Batch inference', 'Batch inference is an offline mode for scoring many records and does not remember a customer.', 'millions of records had to be processed overnight'),
  ],
  rule: 'Agent = model + tools + loop + memory. Long-term memory survives between sessions.',
};

module.exports = R;
