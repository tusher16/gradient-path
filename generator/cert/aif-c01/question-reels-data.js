// Per-question teaching text for the question reels feed (/aws-ai-practitioner-question-reels).
// One entry per question id in questions.js. Questions, options and correct answers are NEVER
// edited here; this file only adds how each one is taught. question-reels.js turns an entry into
// a reel and validates it (see the checks there).
//
//   decide  exact phrases copied from the stem; they light up while the stem is read
//   decode  one or two sentences: what the question is really asking
//   rs      a short label for each right option (same order as q.right), for the diagram
//   why     the mechanism that makes the answer right: a string, or one string per right option
//           for a multiple-response question
//   no      one entry per q.wrong, same order:
//             s     short label for the diagram chip (28 characters at most)
//             why   one specific reason this option fails HERE
//             when  the situation where this option WOULD be right, written to follow
//                   "It would be right when ..." (so no leading "it")
//   rule    the memory line; reuse a topics.js hook or a services.js hook where one fits
//   scene   { type, fig } : choice | pipeline | metric | layers | contrast  (see question-reels.js)
//   docs    optional: AWS documentation URLs for any claim that is not in the question's own x text
//
// status 'pilot': only the ids in `pilot` are built and checked. status 'complete': all 187 questions
// must have an entry or the build fails.
//
// Sources for the pilot: each question's own `x` explanation and topics.js (governance, rag,
// bias-variance, responsible-ai, customization-ladder, aws-ai-services) unless a docs link says otherwise.

const R = {};

R.p06 = {
  decide: ['scanned claim forms', 'field values and tables', 'pulled out automatically'],
  decode: 'Paper forms arrive as images, and structured data has to come out: fields and tables. So the service must read documents, not describe pictures or analyse text that is already typed.',
  rs: ['Amazon Textract'],
  why: 'Textract is built for documents. It reads a scanned page and returns the text, the key-value pairs from form fields, and the tables.',
  no: [
    { s: 'Amazon Comprehend', why: 'Comprehend analyses text that already exists. A scanned form is an image, so there is no text for it to work on yet.',
      when: 'the forms were already typed text and you wanted sentiment, entities or key phrases from them' },
    { s: 'Amazon Rekognition', why: 'Rekognition labels objects and faces in images. It does not pull form fields and tables out of a document.',
      when: 'you needed to find objects, faces or unsafe content in photos or video' },
    { s: 'Amazon Polly', why: 'Polly turns text into speech. It speaks text aloud and reads nothing from a page.',
      when: 'you needed an audio version of text, such as a voice for a read-aloud feature' },
  ],
  rule: 'Textract is the reading glasses. Extracts text from paper.',
  scene: { type: 'choice', fig: { need: ['scanned forms', 'fields and tables'], svc: { r: ['textract'], w: ['comprehend', 'rekognition', 'polly'] } } },
};

R.p34 = {
  decide: ['still quotes the old rules', 'without retraining', 'evidence'],
  decode: 'The files changed but the answers did not, so the index behind the assistant is stale. Refresh the index without retraining anything, and give reviewers a way to check each answer.',
  rs: ['Sync data source', 'Return citations'],
  why: [
    'The knowledge base answers from its index, not straight from S3. Until you sync, the index still holds the old chunks, so a sync re-ingests the changed files.',
    'A citation points each answer back to the policy text it came from, so a reviewer can check the answer against the source.',
  ],
  no: [
    { s: 'Fine-tune each change', why: 'That is exactly the retraining the company wants to avoid, and fine-tuning teaches behaviour, not facts that keep changing.',
      when: 'the assistant must change its tone or output format while the policy text itself stays stable' },
    { s: 'Temperature 0', why: 'Temperature only controls how random the wording is. It does not change which chunks the knowledge base retrieves, so the old rules would still be quoted.',
      when: 'you want more consistent, repeatable wording from one run to the next' },
    { s: 'Prompt caching', why: 'Caching reuses a repeated prompt prefix to save cost and time. It does not refresh the index, so the stale answers stay.',
      when: 'the same long prompt prefix is sent again and again and you want lower cost and latency' },
  ],
  rule: 'Changed files? Sync the index. Citations are the evidence.',
  scene: { type: 'pipeline', fig: { steps: ['New policy files in S3', 'Sync: re-ingest', 'Vector index', 'Retrieve best chunks', 'Answer with citations'],
    fail: 2, note: 'old chunks stay until a sync', ok: [1, 4] } },
};

R.p26 = {
  decide: ['99% on training data', '70% on new data'],
  decode: 'Compare the two scores. A big drop from training data to data the model has never seen means it learned the training set too closely instead of the underlying pattern.',
  rs: ['Overfitting (high variance)'],
  why: 'A 29-point drop from training to new data is the signature of overfitting. The model memorised noise in the training set, so it fails on data it has not seen. Memorising is high variance.',
  no: [
    { s: 'Underfitting', why: 'Underfitting is poor on both training and new data, and here the training score is 99%.',
      when: 'both scores were low, for example 60% and 58%, because the model is too simple for the pattern' },
    { s: 'Generalises well', why: 'Generalising well means the new-data score stays close to the training score, and 99% against 70% is a wide gap.',
      when: 'the two scores were close together, for example 91% and 89%' },
    { s: 'Prompt injection', why: 'Prompt injection is an attack that hides instructions in the input to a generative AI model. It says nothing about a gap between training and new-data scores.',
      when: 'a user typed text that made a chatbot ignore its instructions' },
  ],
  rule: 'High bias = underfit (too simple). High variance = overfit (memorised).',
  scene: { type: 'metric', fig: { bars: [{ l: 'Training data', v: 99 }, { l: 'New data', v: 70 }], max: 100, unit: '%', verdict: '29-point gap = overfitting' } },
};

R.p25 = {
  decide: ['must not give investment advice', 'simplest control'],
  decode: 'The rule is about what the chatbot says, not about who may use it. So pick the control that watches the words going into the model and coming back out.',
  rs: ['Denied topic in Guardrails'],
  why: 'A denied topic detects the subject in the prompt and in the reply and blocks it, and you define the topic in plain language. Like any filter it lowers the risk rather than guaranteeing it, so test it.',
  no: [
    { s: 'IAM policy', why: 'IAM controls who may call the model, not what the model says, so the chatbot could still answer investment questions.',
      when: 'you need to limit which people or services may invoke the model' },
    { s: 'Higher temperature', why: 'Temperature adds randomness to the wording. It cannot detect a subject, so it cannot block one.',
      when: 'you want more varied, creative text' },
    { s: 'CloudTrail', why: 'CloudTrail only records API calls after the fact. It does not stop an answer from being given.',
      when: 'you need an audit trail of who called the model and when' },
  ],
  rule: 'IAM = who may call the model. Guardrails = what it may say.',
  scene: { type: 'layers', fig: { flow: ['Prompt', 'Model', 'Reply'], gates: [{ after: 0, l: 'IAM', sub: 'who may call' }],
    frame: { around: 1, l: 'Guardrails', sub: 'checks prompt and reply' }, side: { l: 'CloudTrail', sub: 'records the API calls' }, ctl: 'frame' } },
};

R.p19 = {
  decide: ['change monthly', 'cites the source', 'never needs retraining'],
  decode: 'The facts change every month, answers must show their source, and nothing may be retrained. That is a look-up problem, not a training problem.',
  rs: ['Bedrock Knowledge Bases (RAG)'],
  why: 'Knowledge Bases is managed RAG. It retrieves the current policy text when the question is asked and returns source citations. When a policy changes you update the data source and sync it, and no model weights change.',
  no: [
    { s: 'Fine-tune every month', why: 'Fine-tuning changes the model’s weights, so each monthly policy change would need another training job, and answers would be out of date between runs.',
      when: 'the policies stay stable and the goal is a fixed tone, format or task skill rather than fresh facts' },
    { s: 'Continued pre-training', why: 'Continued pre-training retrains the model on a large pile of unlabelled text. That is a heavy job, and it still bakes the policies in at one moment in time.',
      when: 'the model must learn a whole specialist field, such as legal or medical vocabulary, from a large body of unlabelled text' },
    { s: 'Pre-train a new model', why: 'Pre-training from scratch is the most expensive rung of the ladder, and it would have to be redone whenever the policies changed.',
      when: 'you need a model of your own built from the ground up and have the data and the budget for it' },
  ],
  rule: 'RAG = open-book exam. Fresh documents, no retraining, answers with citations.',
  scene: { type: 'contrast', fig: {
    a: { t: 'RAG', rows: ['Looks up at question time', 'Sync the data source', 'Changing facts, citations'] },
    b: { t: 'Fine-tuning', rows: ['Changes the model weights', 'Run another training job', 'Task, format and tone'] },
    labels: ['how it knows', 'to update', 'best for'], win: 'a', decide: 'Facts change monthly: look them up' } },
};

// Longest options in the bank (the four-pair matching question). Built only with QR_STRESS=1,
// to test that long option text fits a phone; it is not one of the five pilot reels.
R.p57 = {
  decide: ['pairing', 'correct for all four'],
  decode: 'Four services, four look-alike questions. Anchor on the surest pair: “who called this API?” is always CloudTrail. Any option that gives it to another service is out.',
  rs: ['All four pairs correct'],
  why: 'Macie finds sensitive data in S3. CloudTrail records who called an API. Config checks whether a resource still meets your rules. Inspector scans for known software vulnerabilities, for example in container images.',
  no: [
    { s: 'Every pair swapped', why: 'It gives the API-call question to Macie and the sensitive-data question to CloudTrail, and swaps Config and Inspector as well.',
      when: 'Macie were the service that logs API calls and CloudTrail the one that finds sensitive data, which is the other way round' },
    { s: 'CloudTrail/Config swapped', why: 'It says CloudTrail checks resources against rules and Config shows who called an API. Those two jobs are the other way round.',
      when: 'CloudTrail were the service that evaluates rules and Config were the one that logs API calls' },
    { s: 'Macie/Inspector swapped', why: 'It gives Macie the image-vulnerability question and Inspector the sensitive-data question. Macie scans S3 data; Inspector scans software.',
      when: 'Macie were the scanner for software vulnerabilities and Inspector the finder of sensitive data in S3' },
  ],
  rule: 'Macie = sensitive data. CloudTrail = who did it. Config = still set right. Inspector = vulnerable.',
  scene: { type: 'choice', fig: { need: ['service ↔ question pairs', 'all four correct'], noGlyph: true } },
};

// The rest of the bank lives in qr/*.js, one file per exam domain, merged here.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'qr');
if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((x) => /\.js$/.test(x)).sort()) {
  const part = require('./qr/' + f);
  for (const id of Object.keys(part)) { if (R[id]) throw new Error(`question-reels-data: ${id} is defined twice (${f})`); R[id] = part[id]; }
}

module.exports = {
  status: 'complete',
  pilot: ['p06', 'p34', 'p26', 'p25', 'p19'],
  stress: [],
  reels: R,
};
