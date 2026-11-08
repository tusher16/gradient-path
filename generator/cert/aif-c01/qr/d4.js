// Domain 4: Guidelines for responsible AI. Question reels text; format and rules in ../question-reels-data.js.
// Sources: each question's own x text and topics.js (responsible-ai, bias-variance, transparency).
const n = (s, why, when) => ({ s, why, when });
const R = {};
const GR = 'Guardrails = topic bouncer + profanity filter + PII blur + source-support check, around any model.';
const BV = 'High bias = underfit (too simple). High variance = overfit (memorised).';
const TR = 'Transparent = glass box. Explainable = black box with a good witness.';
const DOCS = (win, decide) => ({ type: 'contrast', fig: {
  a: { t: 'Model Cards', rows: ['Documents your model', 'Use, data, risks', 'One sheet for audit'] },
  b: { t: 'AI Service Cards', rows: ['Documents an AWS service', 'Use cases, limits', 'Published by AWS'] },
  labels: ['covers', 'records', 'form'], win, decide } });

R.p27 = {
  decide: ['one document', 'intended use, training data, evaluation results and known risks'],
  decode: 'Auditors want a single sheet that describes a model: what it is for, what it learned from, how it scored, and where it can fail.',
  rs: ['Amazon SageMaker Model Cards'],
  why: 'Model Cards are the model’s documentation sheet for governance: intended use, training data, evaluation results and known risks in one place.',
  no: [
    n('SageMaker Clarify', 'Clarify measures bias and explains predictions. It does not produce one governance document.', 'a lender had to explain which inputs pushed one applicant’s score down'),
    n('AWS CloudTrail', 'CloudTrail logs API calls, so it records who did what and describes no model.', 'auditors asked who called an API and when'),
    n('Amazon Macie', 'Macie finds sensitive data in S3 and does not document a model.', 'a team had to discover personal data stored in buckets'),
  ],
  rule: 'Model Cards = the model’s documentation sheet. AI Service Cards = the same for AWS’s own services.',
  scene: DOCS('a', 'Your model, one governance sheet: Model Cards'),
};

R.p44 = {
  decide: ['its own model on a SageMaker AI endpoint', 'same denied topics and PII masking', 'without migrating the model'],
  decode: 'The model lives outside Bedrock, but the team wants the guardrail it already built. Which API applies a guardrail to any text?',
  rs: ['Call ApplyGuardrail on inputs and outputs'],
  why: 'ApplyGuardrail evaluates any text against a guardrail without invoking a Bedrock model, so it protects self-hosted and third-party models too.',
  no: [
    n('Import into Bedrock first', 'Guardrails do not only work on Bedrock-hosted models, because ApplyGuardrail checks text from any model.', 'the team wanted to move the model into Bedrock for other reasons'),
    n('Attach an AWS WAF web ACL', 'Attaching AWS WAF filters web requests by pattern, not by meaning, so it cannot apply denied topics or PII masking.', 'the team needed to block malicious web requests such as injection patterns'),
    n('Macie on each response', 'Macie scans data stored in S3, not live model responses.', 'a team had to find personal data in files stored in buckets'),
  ],
  rule: GR,
  scene: { type: 'layers', fig: { flow: ['Input', 'Model', 'Output'], gates: [{ after: 0, l: 'Guardrail', sub: 'checks the input' }, { after: 1, l: 'Guardrail', sub: 'checks the output' }],
    side: { l: 'ApplyGuardrail API', sub: 'any model, any host' }, ctl: 'gate0' } },
};

R.p45 = {
  decide: ['consistent with the company’s written lending rules', 'encoded as a formal policy'],
  decode: 'The answers must be checked against logical rules written as a formal policy. Which Guardrails feature validates against rules?',
  rs: ['Automated Reasoning checks'],
  why: 'Automated Reasoning checks validate a response against rules you encode as a formal policy.',
  no: [
    n('Contextual grounding checks', 'Contextual grounding checks test support from the retrieved source text, not from a formal policy.', 'a RAG answer had to be supported by the retrieved documents'),
    n('Word filters', 'Word filters block exact words and phrases, and they cannot judge whether an answer follows lending rules.', 'a chatbot had to avoid profanity or competitor names'),
    n('Denied topics', 'Denied topics block whole subjects, and they do not check an answer against rules.', 'a chatbot had to refuse a subject such as investment advice'),
  ],
  rule: GR,
};

R.p46 = {
  decide: ['one rejected applicant', 'which inputs pushed their score down the most'],
  decode: 'The explanation is for one person’s decision: which inputs mattered most. Which tool attributes a single prediction to features?',
  rs: ['Clarify feature attributions (SHAP)'],
  why: 'Clarify explains an individual prediction by attributing it to the input features, using SHAP values.',
  no: [
    n('SageMaker Model Cards', 'Model Cards document a model as a whole, not one applicant’s result.', 'auditors needed one sheet on a model’s intended use and risks'),
    n('AWS AI Service Cards', 'AI Service Cards document AWS services and say nothing about one applicant’s score.', 'a team wanted the limits and intended uses of an AWS AI service'),
    n('SageMaker Model Monitor', 'Model Monitor watches a live model for drift and does not explain one decision.', 'a deployed model’s accuracy had dropped as customers changed'),
  ],
  rule: 'Clarify = bias metrics and per-prediction explanations (SHAP). Model Cards = the model’s paperwork.',
};

R.a48 = {
  decide: ['mask phone numbers and email addresses'],
  decode: 'Personal details have to be hidden in what the model says. Which Guardrails feature handles PII?',
  rs: ['Sensitive information (PII) filters'],
  why: 'Sensitive-information filters detect personal data such as phone numbers and emails, and can mask or block it.',
  no: [
    n('Denied topics', 'Denied topics block whole subjects, not specific personal details inside an answer.', 'a bank chatbot had to refuse investment advice'),
    n('Contextual grounding checks', 'Contextual grounding checks test whether an answer is supported by a source, and they do not mask data.', 'a RAG answer had to be supported by its retrieved documents'),
    n('Prompt caching', 'Prompt caching is a cost and latency feature and masks nothing.', 'a repeated long prompt prefix was costing too much'),
  ],
  rule: GR,
};

R.a49 = {
  decide: ['not supported by the retrieved source documents'],
  decode: 'The check is about whether an answer is backed by the retrieved text. Which Guardrails feature does that?',
  rs: ['Contextual grounding check'],
  why: 'Contextual grounding checks score whether a response is grounded in the source and relevant to the query.',
  no: [
    n('Prompt caching', 'Prompt caching reduces cost and delay for repeated prefixes and checks nothing about sources.', 'the same long prompt prefix was being sent with every request'),
    n('An IAM permissions boundary', 'An IAM permissions boundary limits what a role may do and does not check an answer against sources.', 'you needed to cap the permissions a role could ever be given'),
    n('Provisioned Throughput', 'Provisioned Throughput reserves model capacity and does not judge answers.', 'steady heavy traffic needed guaranteed capacity'),
  ],
  rule: GR,
};

R.a50 = {
  decide: ['legal risks of using generative AI', 'Select TWO'],
  decode: 'Legal risks are things that could get the company sued or regulated. Two options are risks, three are benefits.',
  rs: ['IP-infringing outputs', 'Biased outputs that harm a group'],
  why: [
    'Outputs that infringe someone’s intellectual property can lead to legal claims.',
    'Biased outputs that harm a group of customers are a legal as well as an ethical risk.',
  ],
  no: [
    n('Lower inference latency', 'Lower latency is a benefit, so it is not a legal risk.', 'the question asked for performance improvements'),
    n('Reduced token cost', 'Reduced token cost is a benefit, so it is not a legal risk.', 'the question asked for ways to cut the bill'),
    n('Higher model throughput', 'Higher throughput is a benefit, so it is not a legal risk.', 'the question asked for capacity gains'),
  ],
  rule: 'Legal risks: IP infringement, biased outputs, hallucinations, loss of trust. Speed and cost are benefits.',
};

R.a51 = {
  decide: ['Two models give similar quality', 'responsible, sustainable model selection'],
  decode: 'When quality is a tie, the tie-breaker is energy and cost. Which model choice is the responsible one?',
  rs: ['The smaller, more efficient model'],
  why: 'If quality is equal, the smaller model uses less energy and costs less to run, which is the responsible, sustainable choice.',
  no: [
    n('The largest model available', 'The largest model uses more energy and costs more, with no quality gain here.', 'only the largest model could meet the quality bar'),
    n('The most recently released', 'A release date is not a reason on its own, since the newest model is not always more efficient.', 'the newest model scored better on the team’s own tests'),
    n('The widest temperature range', 'The temperature range is not a selection criterion for efficiency or sustainability.', 'the team wanted to compare how creative the models can be'),
  ],
  rule: 'Same quality? Pick the smaller, more efficient model: less energy, less cost.',
};

R.a52 = {
  decide: ['poorly on both its training data and its test data'],
  decode: 'Bad on the data it learned from and bad on new data means it never learned the pattern. Which fit problem is that?',
  rs: ['Underfitting (high bias)'],
  why: 'Poor results everywhere mean the model is too simple to capture the pattern. That is underfitting, or high bias.',
  no: [
    n('Overfitting (high variance)', 'Overfitting is great on training data and poor on test data, and this model is poor on both.', 'a model scored 99% on training data but 70% on new data'),
    n('A well-fitted model', 'A well-fitted model scores well on both training and test data.', 'both scores were high and close together'),
    n('Prompt injection', 'Prompt injection is an attack through a prompt and has nothing to do with training and test scores.', 'a user typed text that made a chatbot ignore its rules'),
  ],
  rule: BV,
  scene: { type: 'contrast', fig: {
    a: { t: 'Underfitting', rows: ['Poor', 'Poor', 'Too simple'] },
    b: { t: 'Overfitting', rows: ['Great', 'Poor', 'Memorised'] },
    labels: ['on training data', 'on new data', 'cause'], win: 'a', decide: 'Poor on both = underfitting (high bias)' } },
};

R.a53 = {
  decide: ['approves applicants from one region', 'measures this bias'],
  decode: 'One group is treated worse than others, and the team wants to measure that bias. Which AWS tool computes bias metrics?',
  rs: ['Amazon SageMaker Clarify'],
  why: 'Clarify computes pre- and post-training bias metrics across groups and explains predictions.',
  no: [
    n('Amazon Macie', 'Macie finds sensitive data in S3, and it does not measure bias.', 'a team had to discover personal data stored in buckets'),
    n('Amazon Textract', 'Textract reads documents and does not measure bias in a model.', 'a team had to extract fields from scanned forms'),
    n('Amazon Polly', 'Polly speaks text aloud and does not measure bias.', 'an app had to read text aloud in a natural voice'),
  ],
  rule: 'Clarify measures bias and explains predictions. Model Monitor watches bias drift in production.',
};

R.a54 = {
  decide: ['equally well for different age groups'],
  decode: 'The question is whether performance is fair across groups. What do you measure, and how?',
  rs: ['Subgroup analysis of the results'],
  why: 'Measuring performance separately for each group is subgroup analysis, which exposes unequal accuracy.',
  no: [
    n('Hyperparameter tuning', 'Hyperparameter tuning changes the model’s settings and does not measure fairness across groups.', 'the team wanted to improve overall accuracy by trying new settings'),
    n('Raise the temperature', 'Raising the temperature changes how random the wording is and measures nothing about groups.', 'you wanted more varied replies'),
    n('Change the chunk size', 'Chunk size changes how documents are split for retrieval and does not measure fairness.', 'retrieval returned irrelevant passages'),
  ],
  rule: 'Measure each group separately: subgroup analysis exposes unequal results.',
};

R.a55 = {
  decide: ['inherently the most interpretable'],
  decode: 'Interpretable means you can read how it decides. Which model shows its decision path?',
  rs: ['A shallow decision tree'],
  why: 'A shallow decision tree shows the exact decision path, so you can read why it decided.',
  no: [
    n('100-layer deep network', 'A 100-layer deep neural network is opaque and needs post-hoc explanation tools.', 'accuracy mattered more than being able to explain each decision'),
    n('70-billion-parameter LLM', 'A language model with 70 billion parameters is opaque and has no readable rule path.', 'the task was open-ended text generation'),
    n('An image diffusion model', 'A diffusion model that makes images is opaque, and its decisions cannot be read as rules.', 'the task was to generate pictures from text'),
  ],
  rule: TR,
  scene: { type: 'contrast', fig: {
    a: { t: 'Shallow tree', rows: ['Shows the decision path', 'Readable rules', 'Glass box'] },
    b: { t: 'Deep network', rows: ['Opaque inside', 'Needs post-hoc tools', 'Black box + witness'] },
    labels: ['how it decides', 'to explain it', 'picture'], win: 'a', decide: 'Most interpretable: the shallow tree' } },
};

R.a56 = {
  decide: ['human-centred explainable AI', 'loan application'],
  decode: 'A good design tells people AI was used, explains the decision, and gives them a way to challenge it.',
  rs: ['Show main factors; offer human review'],
  why: 'Human-centred explainable AI discloses AI decisions, explains them, and gives users a feedback or appeal path, such as a request for human review.',
  no: [
    n('Hide that AI was used', 'Hiding that AI was used fails transparency, because applicants should know AI was involved.', 'there was no AI involved at all in the decision'),
    n('Report only overall accuracy', 'Reporting only the model’s overall accuracy tells an applicant nothing about their own decision.', 'a regulator asked for the model’s aggregate performance'),
    n('Top accuracy, no explaining', 'Choosing the most accurate model regardless of explanation ignores the explanation requirement.', 'the decision had no impact on people and needed no explanation'),
  ],
  rule: TR,
};

R.b48 = {
  decide: ['dimensions of responsible AI', 'Select TWO'],
  decode: 'AWS lists values such as fairness and safety. The other options are performance numbers, not values.',
  rs: ['Fairness', 'Veracity and robustness'],
  why: [
    'Fairness is one of AWS’s responsible AI dimensions.',
    'Veracity and robustness is also one of the dimensions AWS lists.',
  ],
  no: [
    n('Maximum token throughput', 'Token throughput is a performance property, not a responsible AI dimension.', 'the question asked how fast a model can serve requests'),
    n('Lowest latency', 'Latency is a performance property, not a responsible AI dimension.', 'the question asked how quickly a reply is returned'),
    n('Largest parameter count', 'Parameter count is a size property, not a responsible AI dimension.', 'the question asked how big a model is'),
  ],
  rule: 'Responsible AI: fairness, explainability, privacy, safety, veracity, governance, transparency.',
};

R.b49 = {
  decide: ['competitor names or profanity'],
  decode: 'Specific words and phrases must be blocked. Which Guardrails feature blocks exact words?',
  rs: ['Word filters'],
  why: 'Word filters block exact words and phrases, including a profanity list and chosen competitor names.',
  no: [
    n('Contextual grounding checks', 'Contextual grounding checks test whether an answer is supported by its source and do not block words.', 'a RAG answer had to be supported by its retrieved documents'),
    n('AWS KMS encryption', 'AWS KMS manages encryption keys and does not filter what a chatbot says.', 'data at rest had to be encrypted with keys the company controls'),
    n('Amazon Inspector', 'Amazon Inspector scans software for vulnerabilities and does not filter chatbot words.', 'container images had to be scanned for known CVEs'),
  ],
  rule: GR,
};

R.b50 = {
  decide: ['resist users trying to override its instructions'],
  decode: 'Users are trying to talk the bot out of its rules. Which Guardrails setting detects that?',
  rs: ['The prompt-attack content filter'],
  why: 'The prompt-attack content filter detects jailbreak and prompt-injection attempts.',
  no: [
    n('Sensitive information filter', 'The PII filter handles personal data and does not detect attempts to override instructions.', 'phone numbers and emails had to be masked in responses'),
    n('A word filter for “please”', 'A word filter on “please” would block polite requests and would not stop an attack.', 'one exact word had to be blocked everywhere'),
    n('Contextual grounding check', 'The contextual grounding check evaluates responses against their source and does not read the user’s attack.', 'a response had to be supported by retrieved documents'),
  ],
  rule: 'Prompt-attack filter = jailbreaks and injection. PII filter = personal data. Word filter = exact words.',
};

R.b51 = {
  decide: ['85% one gender'],
  decode: 'The data is lopsided. The question asks what that does to what the model learns.',
  rs: ['It learns biased patterns'],
  why: 'Unbalanced data teaches skewed patterns, which produces unfair outcomes for the under-represented group.',
  no: [
    n('The model will underfit', 'Underfitting is about a model that is too simple, not about who is in the data.', 'the model scored poorly on both training and test data'),
    n('Prompts will use more tokens', 'Token use depends on prompt length, and has nothing to do with the gender balance of the data.', 'a long prompt was costing more per request'),
    n('Encryption will fail', 'Encryption protects data and is unaffected by who is in the dataset.', 'the question asked about protecting the dataset'),
  ],
  rule: 'Unfair bias = bad data in, unfair answers out. Check that the data represents everyone.',
};

R.b52 = {
  decide: ['reduce overfitting'],
  decode: 'Overfitting is memorising. The fix is to make the model generalise.',
  rs: ['More diverse data and regularisation'],
  why: 'More varied data and regularisation help a model generalise, which reduces overfitting.',
  no: [
    n('Train longer, same data', 'Training longer on the same data lets the model memorise even more, which makes overfitting worse.', 'the model was underfitting and needed more training'),
    n('Add many more parameters', 'Adding many more parameters gives the model more capacity to memorise, so overfitting gets worse.', 'the model was too simple to capture the pattern'),
    n('Remove the validation set', 'Removing the validation set hides overfitting instead of reducing it.', 'the team had no data to spare for a separate check'),
  ],
  rule: BV,
};

R.b53 = {
  decide: ['Low-confidence predictions', 'reviewed by people before any action'],
  decode: 'Uncertain predictions should go to a human before anything happens. Which AWS service routes them to reviewers?',
  rs: ['Amazon Augmented AI (A2I)'],
  why: 'A2I routes low-confidence predictions to human reviewers, so a person checks them before any action is taken.',
  no: [
    n('Amazon Polly', 'Polly speaks text aloud and does not route predictions to reviewers.', 'an app had to read text aloud in a natural voice'),
    n('AWS CloudTrail', 'CloudTrail logs API calls and does not send predictions to reviewers.', 'auditors asked who called an API and when'),
    n('Amazon Personalize', 'Personalize makes recommendations and does not route predictions to people.', 'a store wanted product recommendations from click history'),
  ],
  rule: 'A2I = a human looks at the low-confidence predictions before anything happens.',
};

R.b54 = {
  decide: ['intended use cases, limitations and responsible-design choices', 'AWS publish'],
  decode: 'These are AWS’s own transparency documents about its AI services. Where does AWS publish them?',
  rs: ['AWS AI Service Cards'],
  why: 'AI Service Cards are AWS’s transparency documents for its AI services: intended use cases, limitations and responsible-design choices.',
  no: [
    n('AWS Artifact', 'Artifact holds compliance reports and agreements, not responsible-AI documentation of services.', 'auditors needed AWS’s SOC or ISO reports'),
    n('AWS Trusted Advisor', 'Trusted Advisor checks your account against best practices and does not describe AI services.', 'a team wanted a checklist of cost, security and performance recommendations'),
    n('SageMaker Model Monitor', 'Model Monitor watches your own deployed models for drift, not AWS’s services.', 'a deployed model’s live data had drifted from its baseline'),
  ],
  rule: 'AI Service Cards = AWS’s transparency sheets for its services. Model Cards = yours, for your models.',
  scene: DOCS('b', 'An AWS service’s limits: AI Service Cards'),
};

R.b55 = {
  decide: ['open-source model', 'published training data', 'regulated use case'],
  decode: 'Regulators and auditors want to see how a model was built. What does an open model with published data give them?',
  rs: ['More transparency and clear licences'],
  why: 'Open weights, published data and clear licences give auditors more transparency into how the model was built and which licences apply.',
  no: [
    n('Always more accurate', 'Open-source models are not always more accurate, so openness is no guarantee of quality.', 'tests showed the open model scoring higher on the team’s own task'),
    n('Removes the need to evaluate', 'Every model still has to be evaluated for the use case, open or not.', 'the model had already passed the team’s own evaluation'),
    n('Inference becomes free', 'Running inference still costs compute, so hosting is not free.', 'the model ran on hardware the team already owned and paid for'),
  ],
  rule: 'Open weights, published data and clear licences = more transparency for auditors.',
};

R.b56 = {
  decide: ['highly accurate deep neural network over a linear model', 'trade-off'],
  decode: 'Complex models usually predict better and explain worse. Which trade-off does the team accept?',
  rs: ['Higher performance, lower interpretability'],
  why: 'Complex models often win on accuracy and lose on explainability: the interpretability-versus-performance trade-off.',
  no: [
    n('Lower performance, clearer', 'Lower performance with higher interpretability describes the linear model, not the deep network.', 'the team picked the simple linear model instead'),
    n('No trade-off at all', 'There is a trade-off between interpretability and performance, so claiming none misstates it.', 'two models matched in accuracy and in how well they explain'),
    n('Linear always trains longer', 'Linear models are typically faster to train, so the claim has it backwards.', 'the question asked which model needs more training time'),
  ],
  rule: TR,
  scene: { type: 'contrast', fig: {
    a: { t: 'Deep network', rows: ['Often more accurate', 'Harder to explain', 'Black box'] },
    b: { t: 'Linear model', rows: ['Often less accurate', 'Easier to explain', 'Glass box'] },
    labels: ['accuracy', 'explaining it', 'picture'], win: 'a', decide: 'Accuracy up, interpretability down' } },
};

module.exports = R;
