// Domain 1: Fundamentals of AI and ML. Question reels text; format and rules in ../question-reels-data.js.
// Sources: each question's own x text and topics.js (ai-nesting, learning-types, data-types, inference-types,
// use-cases, trad-ml-vs-fm, ml-lifecycle, mlops, metrics, aws-ai-services).
const n = (s, why, when) => ({ s, why, when });
const R = {};

R.p01 = {
  decide: ['checking calendars', 'sending invites', 'no human confirming each step'],
  decode: 'The assistant plans, uses tools and acts toward a goal on its own. The question asks which term names a system that acts, not one that only answers.',
  rs: ['Agentic AI'],
  why: 'Agentic AI plans steps, calls tools such as a calendar, a booking system and email, and acts toward a goal without a person approving each step.',
  no: [
    n('Supervised learning', 'Supervised learning is a way to train a model from labelled examples. It says nothing about a system that takes actions with tools.', 'the question described how a model was trained on labelled data, such as emails tagged spam or not spam'),
    n('Computer vision', 'Computer vision is about understanding images and video, and nothing in this scenario involves pictures.', 'the assistant had to read photos or video, for example to spot an empty room on a camera'),
    n('Batch inference', 'Batch inference is an offline way to score a large set of records. It is not a system that acts step by step.', 'the company needed to score millions of records overnight with nobody waiting'),
  ],
  rule: 'Agentic AI = GenAI that plans, uses tools and takes actions.',
};

R.p02 = {
  decide: ['no labels', 'natural customer segments'],
  decode: 'There is no answer key, and the goal is to find groups nobody defined in advance. That is the signature of unsupervised learning.',
  rs: ['Unsupervised (clustering)'],
  why: 'With no labels the algorithm looks for structure on its own and groups similar customers together. That is clustering, the classic unsupervised task.',
  no: [
    n('Supervised classification', 'Classification needs labelled examples of each category, and these 2 million records have no labels.', 'each record already carried a segment label and you wanted to predict the segment of new customers'),
    n('Reinforcement learning', 'Reinforcement learning needs an environment that hands out rewards for actions, and nothing here gives rewards.', 'an agent learned by trial and error, such as a robot learning to walk'),
    n('Linear regression', 'Linear regression predicts a number from labelled examples, and the goal here is groups, not a number.', 'you wanted to predict a numeric value, such as next month’s spend, from past values'),
  ],
  rule: 'Answer key = supervised. No key, find groups = unsupervised. Points for good moves = reinforcement.',
};

R.p03 = {
  decide: ['every transformer each 10 seconds', 'predict failures'],
  decode: 'Readings arrive in time order, one every 10 seconds. The question asks what kind of data has an order that carries the signal.',
  rs: ['Time-series data'],
  why: 'Readings ordered by timestamp are time-series data, and the order itself carries the signal. They are numeric, so they are not image or text data.',
  no: [
    n('Unstructured image data', 'Power-draw readings are numbers on a timeline, not pictures.', 'the utility photographed each transformer and wanted a model to spot damage in the images'),
    n('Unlabelled text data', 'The readings are numeric measurements, not free text, and the question says nothing about labels.', 'the utility collected written inspection notes with no tags'),
    n('Static reference data', 'Static reference data barely changes, but a reading every 10 seconds changes constantly.', 'the table was a fixed list, such as transformer model numbers, that rarely changes'),
  ],
  rule: 'Table = structured. Everything else = unstructured. Clock in the data = time-series.',
};

R.p04 = {
  decide: ['40 million customer records each night', 'Nobody waits on an individual prediction'],
  decode: 'A huge offline job on a schedule, with no one waiting for any single answer. The question asks for the cheapest way to run it.',
  rs: ['SageMaker batch transform'],
  why: 'A large offline job with nobody waiting is batch. Batch transform spins up, scores the whole dataset in S3 and shuts down, so you pay only while it runs.',
  no: [
    n('Real-time endpoint 24/7', 'A real-time endpoint bills while it sits idle all day, and nobody here needs an instant answer.', 'each prediction had to come back in milliseconds, such as a fraud check at checkout'),
    n('Serverless per record', 'Calling serverless inference 40 million times adds overhead per record compared with one batch job.', 'traffic was a few unpredictable requests a day and the endpoint could sit idle'),
    n('Provisioned Throughput', 'Provisioned Throughput reserves capacity for foundation models, and this is a custom scoring model.', 'you needed guaranteed throughput for a foundation model with steady, heavy traffic'),
  ],
  rule: 'Waiting customer = real-time. Overnight pile = batch. Big job, call me later = async.',
};

R.p05 = {
  decide: ['LEAST suited to machine learning'],
  decode: 'This one is reversed: pick the task where machine learning is the wrong tool. Look for an exact rule that never changes.',
  rs: ['Sales tax from a fixed table'],
  why: 'When the rule is known and the answer must be exact every time, a simple calculation beats a model that predicts. Tax from a published rate table is exactly that.',
  no: [
    n('Spotting odd transactions', 'Unusual card transactions follow patterns too fuzzy and numerous to write as rules, which is where ML helps.', 'a fixed rule, such as a published daily limit, decided the answer exactly'),
    n('Routing emails by topic', 'Email topics vary in wording and no fixed rule covers them all, so a classifier learns them from examples.', 'every email carried a fixed code in its subject line that told you the team'),
    n('Forecasting product demand', 'Demand depends on many changing factors with no exact formula, so a model learns the pattern from history.', 'demand was set by a signed contract with fixed quantities'),
  ],
  rule: 'Number → regression. Category → classification. Hidden groups → clustering. Must be exact → no ML.',
};

R.p07 = {
  decide: ['explain every loan rejection', '5 million applications a day', 'tabular data'],
  decode: 'Neat table data, huge volume, and a regulator demanding explanations. The question asks which kind of model suits all three at once.',
  rs: ['Traditional ML on tabular data'],
  why: 'Tabular data, very high volume, tight cost and a hard explainability requirement all point to traditional ML. Tools such as SHAP can explain each decision from a tree model.',
  no: [
    n('Large multimodal FM', 'A large foundation model costs far more per prediction at 5 million a day and is hard to explain to a regulator.', 'applications arrived as messy scanned letters, photos and free text rather than a table'),
    n('Image diffusion model', 'Diffusion models generate images, and nothing here asks for an image to be made.', 'the task was to generate new pictures from a text description'),
    n('LLM prompted per application', 'Prompting an LLM for every application is costly at this volume and its reasoning is hard to explain.', 'the input was free text with many different tasks and the volume was low'),
  ],
  rule: 'Neat table + must explain + huge volume → traditional ML. Messy language, many tasks → FM.',
};

R.p08 = {
  decide: ['clean and normalise training data', 'visual, no-code tool'],
  decode: 'The job is data preparation before training, and the team wants point-and-click, not code. The question asks which service does that.',
  rs: ['AWS Glue DataBrew'],
  why: 'Glue DataBrew is visual, no-code data preparation: you clean and normalise data with point-and-click steps before training.',
  no: [
    n('Amazon Inspector', 'Inspector scans software for vulnerabilities and has no data-cleaning features.', 'the team needed to scan EC2 instances or container images for known CVEs'),
    n('SageMaker Model Monitor', 'Model Monitor watches a model that is already deployed, and the team has not trained one yet.', 'a deployed model’s live data had drifted from its training baseline'),
    n('AWS CloudTrail', 'CloudTrail logs API calls, so it records who did what and cleans no data.', 'auditors asked who called an API and when'),
  ],
  rule: 'Goal → data → clean → features → train → evaluate → deploy → monitor → retrain. A loop, not a line.',
};

R.p09 = {
  decide: ['accuracy has dropped', 'customer behaviour changed', 'detects this automatically'],
  decode: 'A deployed model got worse because the world changed. The question asks which SageMaker feature notices that drift on its own.',
  rs: ['SageMaker Model Monitor'],
  why: 'Model Monitor compares live data and predictions with a baseline and alerts you on data, quality, bias and attribution drift.',
  no: [
    n('SageMaker Ground Truth', 'Ground Truth organises people to label training data. It does not watch a deployed model.', 'you needed humans to label 100,000 images before training'),
    n('SageMaker JumpStart', 'JumpStart is a shelf of pre-trained models and solutions, and it does no monitoring.', 'the team wanted to start from a ready-made model instead of training from scratch'),
    n('SageMaker Model Cards', 'Model Cards document a model’s purpose and details. They are paperwork, not drift detection.', 'you needed to record a model’s intended use and limits for reviewers'),
  ],
  rule: 'MLOps = the model ships the same way every time, and someone notices when it goes stale.',
};

R.p10 = {
  decide: ['miss as few real cases as possible', 'more false alarms'],
  decode: 'Missing a real case is the costly mistake, and extra false alarms are acceptable. The question asks which metric measures catching real cases.',
  rs: ['Recall'],
  why: 'Recall is the share of real positives the model catches, which is exactly “miss as few as possible”.',
  no: [
    n('Precision', 'Precision penalises false alarms, and this team has said it accepts them.', 'false alarms were costly, such as legitimate emails landing in the spam folder'),
    n('Accuracy', 'Accuracy hides a rare class: a model that never flags the disease can still score high.', 'the classes were balanced and every kind of error cost about the same'),
    n('RMSE', 'RMSE measures the error of a predicted number, so it belongs to regression, not screening.', 'the model predicted a number, such as a house price'),
  ],
  rule: 'Precision = “when I shout fire, is there fire?” Recall = “did I catch every fire?”',
  scene: { type: 'contrast', fig: {
    a: { t: 'Recall', rows: ['Real cases it catches', 'A miss costs the most', 'Cancer screening'] },
    b: { t: 'Precision', rows: ['Alarms that are real', 'A false alarm costs most', 'Spam folder'] },
    labels: ['it measures', 'use it when', 'example'], win: 'a', decide: 'Miss as few real cases as possible' } },
};

R.p48 = {
  decide: ['scanned claim letters', 'pull out the text', 'sentiment and any personal data', 'no ML expertise'],
  decode: 'Two jobs in a row: first read text off scanned paper, then analyse that text for sentiment and personal data. Pick one service for each job.',
  rs: ['Amazon Textract', 'Amazon Comprehend'],
  why: [
    'Textract reads the scanned letters and pulls out the text, which is the first job.',
    'Comprehend then finds sentiment and personal data (PII) in the extracted text.',
  ],
  no: [
    n('Amazon Rekognition', 'Rekognition labels objects and faces in images. It does not extract the words from a letter.', 'the task was to find objects, faces or unsafe content in photos'),
    n('Amazon Transcribe', 'Transcribe turns speech into text, and these letters contain no audio.', 'the claims arrived as recorded phone calls to convert to text'),
    n('Amazon Polly', 'Polly turns text into speech, which is the opposite direction from reading a letter.', 'the insurer wanted the letters read aloud to customers'),
  ],
  rule: 'Textract reads paper. Comprehend understands text. Chain them: paper → text → meaning.',
  scene: { type: 'pipeline', fig: { steps: ['Scanned claim letters', 'Textract: extract the text', 'Comprehend: sentiment and PII'], ok: [1, 2] } },
};

R.p49 = {
  decide: ['understands requests', 'change my booking', 'in their own language'],
  decode: 'The chatbot must work out what the customer wants, and answer in the customer’s language. Two jobs: understanding intent, and translating.',
  rs: ['Amazon Lex', 'Amazon Translate'],
  why: [
    'Lex builds the chatbot: it understands intents, such as changing a booking, and the slots that go with them.',
    'Translate converts between languages, so the answers reach customers in their own language.',
  ],
  no: [
    n('Amazon Personalize', 'Personalize recommends items from interaction history. It does not understand a request.', 'the company wanted “customers who booked this also booked” suggestions'),
    n('Amazon Textract', 'Textract reads scanned documents, and this chatbot has none.', 'customers sent scanned booking forms to be read'),
    n('Amazon Rekognition', 'Rekognition analyses images and video, and this chat is text.', 'the chatbot had to recognise faces or objects in uploaded photos'),
  ],
  rule: 'Lex = the conversation. Translate = the language. Polly speaks; Transcribe listens.',
};

R.p50 = {
  decide: ['customers who bought this also bought', 'click and purchase history', 'without building a model'],
  decode: 'Recommendations learned from what people clicked and bought, with no model for the team to build. The question names the service made for that.',
  rs: ['Amazon Personalize'],
  why: 'Personalize builds recommendations from user-item interaction data such as clicks and purchases, without you building a model.',
  no: [
    n('Amazon Comprehend', 'Comprehend analyses text, such as sentiment, and does not recommend products.', 'the store wanted the sentiment of its product reviews'),
    n('Amazon Lex', 'Amazon Lex builds chatbots, and nothing here asks for a conversation.', 'the store wanted a chatbot to take orders by chat'),
    n('SageMaker Ground Truth', 'Ground Truth organises labelling of training data. It produces no recommendations.', 'people were needed to label thousands of product images'),
  ],
  rule: 'Personalize sniffs your taste: recommendations from clicks and purchases.',
};

R.p51 = {
  decide: ['500 MB video files', 'about 20 minutes', 'notified when it is done', 'sporadic'],
  decode: 'Big files, long processing, a notification at the end, and quiet periods in between. The question asks which SageMaker serving mode matches that shape.',
  rs: ['Asynchronous inference'],
  why: 'Large payloads, long processing and a notification on completion describe asynchronous inference, which can also scale to zero between uploads.',
  no: [
    n('Real-time endpoint', 'A real-time endpoint caps payload size far below 500 MB and answers within a short time limit, so a 20 minute job cannot fit.', 'a customer waited for an instant answer on a small payload'),
    n('Serverless inference', 'Serverless inference caps payloads at 4 MB and processing at 60 seconds, so 500 MB and 20 minutes cannot fit.', 'requests were small, short and rare, and a cold start was fine'),
    n('Nightly batch transform', 'A nightly batch makes each user wait until tomorrow for a result they expect soon after uploading.', 'a whole pile of files could wait for an overnight run, with nobody watching'),
  ],
  rule: 'Waiting = real-time. Overnight pile = batch. Call me later = async. Rare traffic = serverless.',
};

R.p53 = {
  decide: ['exact GPU type', 'inside its own VPC', 'accepts the extra operational work'],
  decode: 'The team wants control over the hardware and the network and will carry the operations. The question asks which serving approach gives that control.',
  rs: ['Self-host: SageMaker endpoint, ECS or EKS'],
  why: 'Self-hosting gives control of the hardware and the network, at the cost of patching, scaling and paying for idle capacity.',
  no: [
    n('Import into Bedrock', 'Bedrock is managed, so the team would not choose the GPU type.', 'the team wanted AWS to run and scale the model with no hardware choices'),
    n('Serve it from Amazon Quick', 'Amazon Quick is an AI workspace for business users to ask questions of their data. It does not host a model for serving.', 'analysts needed to ask questions of their data and build dashboards without writing code'),
    n('A Glue DataBrew job', 'DataBrew prepares data and does not host models for serving.', 'the team needed to clean and normalise data before training'),
  ],
  rule: 'Managed (Bedrock) = easy, no hardware choice. Self-hosted = control, plus the ops work.',
};

R.a01 = {
  decide: ['relationship between AI, machine learning and deep learning'],
  decode: 'This is the nesting question: which is the biggest box and which sits inside which.',
  rs: ['Deep learning ⊂ ML ⊂ AI'],
  why: 'The nesting runs AI contains machine learning, which contains deep learning, and generative AI sits inside deep learning.',
  no: [
    n('ML inside deep learning', 'This reverses the nesting: machine learning is the wider field and deep learning is one kind of it.', 'the statement read “deep learning is a subset of machine learning”'),
    n('AI is a subset of ML', 'This puts the biggest box inside a smaller one: AI covers any machine doing something smart, including hand-written rules.', 'the statement read “machine learning is a subset of AI”'),
    n('The fields are unrelated', 'Deep learning is a kind of machine learning, and machine learning is a kind of AI, so they are closely related.', 'the question asked about fields that really are separate, such as accounting and chemistry'),
  ],
  rule: 'Boxes inside boxes: AI ⊃ ML ⊃ deep learning ⊃ GenAI. Agentic = GenAI that takes actions.',
  scene: { type: 'pipeline', fig: { steps: ['AI: any machine doing something smart', 'Machine learning: learns from examples', 'Deep learning: many-layer networks'], ok: [0, 1, 2] } },
};

R.a02 = {
  decide: ['What is inference'],
  decode: 'Two phases exist: learning, then using what was learned. The question asks which phase is called inference.',
  rs: ['Using a trained model on new data'],
  why: 'Inference is running the finished model on new inputs to get predictions. Training is the earlier phase that adjusts weights.',
  no: [
    n('Labelling before training', 'Labelling prepares examples for training, and it happens before any model exists.', 'the question asked about preparing the examples a model learns from'),
    n('Adjusting weights', 'Adjusting weights from examples is training, the phase that comes before inference.', 'the question asked how a model learns'),
    n('Choosing the algorithm', 'Choosing the algorithm is a design step taken before training, not use of the finished model.', 'the question asked how a team picks a learning method'),
  ],
  rule: 'Training = learning. Inference = using what was learned.',
  scene: { type: 'contrast', fig: {
    a: { t: 'Training', rows: ['Adjusts model weights', 'Learns from examples', 'Happens first'] },
    b: { t: 'Inference', rows: ['Weights stay fixed', 'Predicts on new data', 'Happens after'] },
    labels: ['what changes', 'its input', 'order'], win: 'b', decide: 'Finished model, new data = inference' } },
};

R.a03 = {
  decide: ['positive score when it moves forward', 'negative score when it falls'],
  decode: 'No answer key and no groups to find: the robot learns from scores for what it just did. The question asks which learning type uses rewards.',
  rs: ['Reinforcement learning'],
  why: 'Learning from rewards and penalties through trial and error is reinforcement learning. The robot keeps the moves that earn positive scores.',
  no: [
    n('Supervised learning', 'Supervised learning needs an answer key of labelled examples, and the robot has none, only scores.', 'every example came with the correct answer, such as emails tagged spam'),
    n('Unsupervised learning', 'Unsupervised learning finds groups in unlabelled data, and the robot is not grouping anything.', 'the task was to discover customer segments in unlabelled records'),
    n('Self-supervised learning', 'Self-supervised learning builds labels from the data itself, such as the next word, and there is no reward in it.', 'a model learned by predicting hidden or next tokens in text'),
  ],
  rule: 'Answer key = supervised. No key, find groups = unsupervised. Points for good moves = reinforcement.',
};

R.a04 = {
  decide: ['each tagged “spam” or “not spam”'],
  decode: 'Every example comes with its correct label, and the model must predict the category. That is the supervised pattern.',
  rs: ['Supervised learning (classification)'],
  why: 'Labelled examples mapped to a category is supervised classification: the model learns from emails already tagged spam or not spam.',
  no: [
    n('Unsupervised clustering', 'Clustering uses no labels, and these emails are tagged.', 'the emails had no tags and you wanted to find natural groups'),
    n('Reinforcement learning', 'Reinforcement learning needs a reward signal from an environment, and there is no reward here.', 'an agent earned points for good moves, like a game-playing program'),
    n('Dimensionality reduction', 'Dimensionality reduction shrinks the number of features and predicts no category.', 'a dataset had hundreds of columns and you wanted fewer before training'),
  ],
  rule: 'Answer key = supervised. No key, find groups = unsupervised.',
};

R.a05 = {
  decide: ['unstructured data', 'Select TWO'],
  decode: 'Unstructured means no fixed rows and columns. Look for the two options that are not tables.',
  rs: ['Recorded customer service calls', 'Photos of damaged vehicles'],
  why: [
    'Audio recordings have no fixed row-and-column shape, so they are unstructured.',
    'Images have no fixed columns either, so photos are unstructured data.',
  ],
  no: [
    n('Orders table, fixed columns', 'A table with fixed columns is structured data by definition.', 'the orders were scanned paper forms with no fixed fields'),
    n('Relational database', 'A relational database stores rows and columns under a schema, which is structured.', 'the balances were written in free-text emails'),
    n('CSV of daily stock prices', 'A CSV has fixed columns and rows, so it is structured, even though it is plain text.', 'the prices were embedded in news articles or audio'),
  ],
  rule: 'Table = structured. Everything else (text, image, audio) = unstructured.',
};

R.a06 = {
  decide: ['about 20 minutes per file', 'around 500 MB', 'notified when results are ready'],
  decode: 'Large input, long processing, and users who do not need to wait on the screen. The question asks which SageMaker mode fits that.',
  rs: ['Asynchronous inference'],
  why: 'Asynchronous inference queues large payloads with long processing times and notifies you on completion, which is what these users want.',
  no: [
    n('Real-time endpoint', 'Real-time endpoints have tight payload and timeout limits, and 500 MB over 20 minutes exceeds them.', 'the answer was needed instantly, for a small request'),
    n('Serverless inference', 'Serverless inference also has small payload and timeout limits that this workload exceeds.', 'requests were small and short and traffic was rare'),
    n('Nightly batch transform', 'A fixed nightly batch makes users wait for the schedule rather than for their own file.', 'all the files could wait for one overnight run with nobody watching'),
  ],
  rule: 'Waiting customer = real-time. Overnight pile = batch. Big job, call me later = async.',
};

R.a07 = {
  decide: ['a few times a day', 'unpredictable times', 'pay nothing while it is idle', 'short delay on the first request'],
  decode: 'Rare, unpredictable use, no charge while idle, and a delay on the first call is acceptable. That points to the mode that scales to zero.',
  rs: ['SageMaker Serverless Inference'],
  why: 'Serverless inference scales to zero when idle and accepts cold-start latency on the first request, so you pay nothing between uses.',
  no: [
    n('Real-time endpoint on a GPU', 'A real-time endpoint bills continuously while it runs, even when no one is calling it.', 'steady traffic needed instant answers all day'),
    n('Batch transform', 'Batch transform does not answer interactive requests, and this tool is used live.', 'a large set of records could be scored together in one overnight job'),
    n('An always-on EC2 instance', 'An EC2 instance that is always on bills for every hour, including the idle ones.', 'the team needed full control of the server and constant availability'),
  ],
  rule: 'Rare traffic, pay per use = serverless. Waiting customer = real-time. Overnight pile = batch.',
};

R.a08 = {
  decide: ['predict the selling price', 'size, location and age'],
  decode: 'The answer is a number on a scale, not a category. The question asks which problem type predicts a number.',
  rs: ['Regression'],
  why: 'Predicting a continuous number, here a price, from features such as size, location and age is regression.',
  no: [
    n('Classification', 'Classification predicts a category, and a price is a number.', 'the goal was to label each house as cheap, mid-range or expensive'),
    n('Clustering', 'Clustering finds unlabelled groups and predicts no price.', 'the goal was to discover natural groups of houses with no labels'),
    n('Reinforcement learning', 'Reinforcement learning learns actions from rewards, and no actions or rewards appear here.', 'an agent learned how to bid in auctions by trial and error'),
  ],
  rule: 'Number → regression. Category → classification. Hidden groups → clustering.',
};

R.a09 = {
  decide: ['group thousands of news articles', 'without any predefined categories'],
  decode: 'There are no categories to start from, so the algorithm has to find the groups. That is the unsupervised grouping technique.',
  rs: ['Clustering'],
  why: 'Discovering groups with no labels is clustering: similar articles end up together without anyone naming the topics first.',
  no: [
    n('Regression', 'Regression predicts a number, and the publisher wants groups.', 'the goal was to predict how many readers an article would get'),
    n('Binary classification', 'Binary classification needs predefined categories and labelled examples, and there are none.', 'each article already carried a label such as sports or not sports'),
    n('Reinforcement learning', 'Reinforcement learning learns from rewards, and no rewards are in play.', 'a system learned which headline to show by earning clicks as rewards'),
  ],
  rule: 'Number → regression. Category → classification. Hidden groups → clustering.',
};

R.a10 = {
  decide: ['convert recorded calls into text', 'redact credit card numbers'],
  decode: 'Spoken audio has to become written text, and card numbers must be removed. Which service listens and writes?',
  rs: ['Amazon Transcribe'],
  why: 'Transcribe converts speech to text and supports PII redaction, so credit card numbers can be removed from the transcript.',
  no: [
    n('Amazon Polly', 'Polly turns text into speech, the opposite direction from converting calls to text.', 'the company wanted written notices read aloud by a natural voice'),
    n('Amazon Translate', 'Translate changes text from one language to another and does not listen to audio.', 'the transcripts had to be converted into Spanish'),
    n('Amazon Lex', 'Amazon Lex builds conversational bots and is not a tool for transcribing recordings.', 'the company wanted a bot to hold the call itself'),
  ],
  rule: 'TranSCRIBE writes down what you say; POLLY the parrot speaks.',
};

R.a11 = {
  decide: ['positive or negative', 'extract the product names'],
  decode: 'The text is already written. The jobs are to judge its mood and to pull out the names it mentions.',
  rs: ['Amazon Comprehend'],
  why: 'Comprehend does sentiment analysis and entity extraction on text, so it can tell positive from negative and find the product names.',
  no: [
    n('Amazon Textract', 'Textract pulls text out of scanned documents, and these reviews are already text.', 'the reviews arrived as scanned paper forms'),
    n('Amazon Rekognition', 'Rekognition analyses images and video, not written reviews.', 'customers uploaded product photos to check for unsafe content'),
    n('Amazon Personalize', 'Personalize recommends items from behaviour and does not read sentiment from text.', 'the store wanted “customers who bought this also bought” suggestions'),
  ],
  rule: 'Comprehend understands text: sentiment, entities, key phrases, PII.',
};

R.a12 = {
  decide: ['correctly orders a typical ML pipeline'],
  decode: 'The order is a logic question: you cannot train without data or deploy an untested model.',
  rs: ['Collect, prepare, train, test, deploy, monitor'],
  why: 'Data comes first, then preparation and features, training, evaluation, deployment and monitoring, which loops back to retraining.',
  no: [
    n('Train, then collect data', 'This trains before any data exists, so there is nothing to learn from.', 'a pre-trained model was being reused and data came later for fine-tuning'),
    n('Deploy first', 'This deploys before a model is trained, so there is nothing to serve.', 'the question asked about shipping a ready-made model before monitoring'),
    n('Evaluate first', 'This evaluates before a model exists, so there is nothing to score.', 'a model was already built and only needed testing before release'),
  ],
  rule: 'Goal → data → clean → features → train → evaluate → deploy → monitor → retrain. A loop, not a line.',
  scene: { type: 'pipeline', fig: { steps: ['Collect data', 'Prepare data and features', 'Train', 'Evaluate', 'Deploy', 'Monitor'], ok: [0, 1, 2, 3, 4, 5] } },
};

R.a13 = {
  decide: ['0.5% of transactions', 'labels every transaction legitimate', '99.5% accuracy'],
  decode: 'The model catches no fraud at all, yet its accuracy looks excellent. The question asks what that tells you about the metric.',
  rs: ['Accuracy misleads; check recall and precision'],
  why: 'On imbalanced data, always predicting the majority class gives high accuracy and zero recall for fraud. Check recall and precision on the fraud class.',
  no: [
    n('Ready for production', 'The model catches zero fraud, so a 99.5% accuracy score hides that it is useless for its purpose.', 'recall on the fraud class was also high'),
    n('The model is overfitting', 'Overfitting means memorising training data and failing on new data, but this model learned nothing at all.', 'training accuracy was far higher than accuracy on new data'),
    n('Switch evaluation to RMSE', 'RMSE is an error measure for predicted numbers, and this is a yes-or-no classification.', 'the model predicted a number, such as a house price'),
  ],
  rule: 'Accuracy hides a rare class. For rare events, look at recall and precision.',
  scene: { type: 'metric', fig: { bars: [{ l: 'Accuracy', v: 99.5 }, { l: 'Fraud recall', v: 0 }], max: 100, unit: '%', verdict: 'Looks great, catches no fraud' } },
};

R.b01 = {
  decide: ['generative AI rather than traditional predictive ML'],
  decode: 'Generative AI makes new content, while predictive ML scores or labels what exists. Find the option that creates something.',
  rs: ['Writing a product description'],
  why: 'Creating new content, here a product description from a list of features, is generative AI.',
  no: [
    n('Predicting churn probability', 'Churn probability is a score for an existing customer, which is predictive ML.', 'the task was to write a personalised retention email for each customer'),
    n('Classifying fraud', 'Labelling a transaction as fraud or not is classification, a predictive task.', 'the task was to generate a summary of each fraud case'),
    n('Forecasting inventory', 'Forecasting next week’s inventory predicts a number from history, which is predictive ML.', 'the task was to draft a new supplier email from the forecast'),
  ],
  rule: 'Predicts or labels = predictive ML. Makes new text, images or code = generative AI.',
};

R.b02 = {
  decide: ['algorithm and a model'],
  decode: 'One word names the recipe for learning and the other names the result. The question asks which is which.',
  rs: ['Algorithm = procedure; model = trained result'],
  why: 'An algorithm, such as gradient boosting, learns from data and outputs a model. The model is the fitted thing you deploy.',
  no: [
    n('Model is the procedure', 'This swaps the two terms: the procedure that learns is the algorithm.', 'the question defined the algorithm as the learning method'),
    n('They mean the same thing', 'They are different: one is the learning procedure and the other is its trained output.', 'two names were used for the same deployed artefact'),
    n('Model is the dataset', 'The training dataset is the input to learning, not the model that comes out.', 'the question asked what a model is trained on'),
  ],
  rule: 'Algorithm = the recipe. Model = the cake you serve.',
  scene: { type: 'contrast', fig: {
    a: { t: 'Algorithm', rows: ['The learning procedure', 'Learns from data', 'Example: boosting'] },
    b: { t: 'Model', rows: ['The trained result', 'What you deploy', 'Makes predictions'] },
    labels: ['it is', 'role', 'then'], win: 'a', decide: 'Algorithm learns; model is the output' } },
};

R.b03 = {
  decide: ['pre-trained on huge text corpora'],
  decode: 'The question asks how a foundation model gets its labels when no human tags billions of sentences.',
  rs: ['Self-supervised learning'],
  why: 'Pre-training creates its own labels from the text, predicting the next or a masked token, so no human labelling is needed.',
  no: [
    n('Supervised, label per line', 'Humans labelling every sentence of a huge corpus is impractical, and pre-training avoids it.', 'a smaller model was trained on a few thousand hand-tagged examples'),
    n('Reinforcement learning alone', 'Reinforcement learning, such as RLHF, comes later as a refinement and is not how pre-training works.', 'a model was tuned afterwards using human feedback as a reward'),
    n('Clustering', 'Clustering groups data and is not how foundation models are trained to predict tokens.', 'the task was to discover natural groups in unlabelled text'),
  ],
  rule: 'Pre-training = self-supervised: the text supplies its own answers.',
};

R.b04 = {
  decide: ['10,000 X-ray images', 'tagged by radiologists'],
  decode: 'The data is pictures, and experts have already attached a label to each one. Name that kind of dataset.',
  rs: ['Labelled image data'],
  why: 'Images with expert-assigned categories are labelled image data, ready for supervised classification.',
  no: [
    n('Unlabelled time-series data', 'The X-rays carry radiologist tags, so they are labelled, and they are not ordered readings over time.', 'readings were logged every few seconds with no tags'),
    n('Structured tabular data', 'X-ray images have no fixed rows and columns, so they are unstructured, not a table.', 'the data was a table of patient records with fixed fields'),
    n('Unlabelled text data', 'The data is images, not text, and the tags mean it is labelled.', 'the data was a pile of written reports with no tags'),
  ],
  rule: 'Table = structured. Everything else = unstructured. Answer key attached = labelled.',
};

R.b05 = {
  decide: ['people to label 100,000 images'],
  decode: 'Humans have to attach labels to a large image set before training. Which service runs that labelling work?',
  rs: ['Amazon SageMaker Ground Truth'],
  why: 'Ground Truth runs human labelling workflows, with optional automated labelling, to produce training data.',
  no: [
    n('Amazon Rekognition', 'Rekognition is a pre-trained image analysis API and it does not organise people to label images.', 'the company wanted to detect objects or unsafe content in images with no training'),
    n('Amazon Macie', 'Macie finds sensitive data in S3, and has no labelling workflow.', 'the company needed to discover personal data stored in buckets'),
    n('Amazon Comprehend', 'Comprehend analyses text, not images, and does not run labelling.', 'the company wanted sentiment from written reviews'),
  ],
  rule: 'Ground Truth = people who label your training data.',
};

R.b06 = {
  decide: ['under 100 milliseconds', 'during checkout'],
  decode: 'A person is waiting at checkout, so the answer must come back fast. Which serving mode is always on and low-latency?',
  rs: ['A real-time endpoint'],
  why: 'A customer waiting at checkout needs a persistent, low-latency real-time endpoint that answers each request immediately.',
  no: [
    n('Batch transform', 'Batch transform scores a whole dataset in a job, and results come back later, not in 100 milliseconds.', 'millions of records could be scored together overnight'),
    n('Asynchronous inference', 'Asynchronous inference queues the request and notifies later, which cannot meet a 100 millisecond limit.', 'a large file took minutes and the user was notified afterwards'),
    n('A nightly batch job', 'A nightly job runs once a day, so the checkout score would arrive far too late.', 'scores were needed by morning for a report with nobody waiting'),
  ],
  rule: 'Waiting customer = real-time. Overnight pile = batch. Big job, call me later = async.',
};

R.b07 = {
  decide: ['NOT appropriate'],
  decode: 'This is reversed: find where ML is the wrong tool. A fixed rule that must be exact beats a model that predicts.',
  rs: ['A regulation needs an exact calculation'],
  why: 'ML predicts; it does not guarantee an exact outcome. Where a fixed rule must be applied exactly, write the rule.',
  no: [
    n('Data too large to review', 'Volume beyond what staff can review is a classic reason to use ML.', 'the data was small and one person could check every case'),
    n('Patterns too complex', 'Patterns too complex to write as rules are exactly what ML learns from examples.', 'one short rule covered every case exactly'),
    n('Scaling beyond headcount', 'Needing to scale beyond what people can do is a classic reason to use ML.', 'the work was low volume and fully handled by the current team'),
  ],
  rule: 'Number → regression. Category → classification. Hidden groups → clustering. Must be exact → no ML.',
};

R.b08 = {
  decide: ['fraudulent, yes or no'],
  decode: 'There are exactly two possible answers. The question asks which ML problem type predicts one of two categories.',
  rs: ['Binary classification'],
  why: 'Two possible categories, fraud or not fraud, is binary classification.',
  no: [
    n('Regression', 'Regression predicts a number, and the answer here is yes or no.', 'the team wanted the dollar amount of the loss'),
    n('Clustering', 'Clustering finds unlabelled groups, and this needs a yes-or-no label.', 'transactions had no labels and the goal was to discover groups'),
    n('Dimensionality reduction', 'Dimensionality reduction shrinks the feature count and gives no yes-or-no answer.', 'there were hundreds of columns and the team wanted fewer'),
  ],
  rule: 'Number → regression. Category → classification (two = binary). Hidden groups → clustering.',
};

R.b09 = {
  decide: ['read aloud', 'natural-sounding voice'],
  decode: 'Written articles have to become spoken audio. Which service speaks?',
  rs: ['Amazon Polly'],
  why: 'Polly turns text into lifelike speech, so articles can be read aloud in a natural voice.',
  no: [
    n('Amazon Transcribe', 'Transcribe does the opposite, turning speech into text.', 'recorded interviews needed written transcripts'),
    n('Amazon Comprehend', 'Comprehend analyses text for sentiment and entities and makes no audio.', 'the site wanted the mood of each article'),
    n('Amazon Textract', 'Textract extracts text from scanned documents and does not speak.', 'the articles were scanned paper pages to digitise'),
  ],
  rule: 'TranSCRIBE writes down what you say; POLLY the parrot speaks.',
};

R.b10 = {
  decide: ['inappropriate content in images', 'users upload'],
  decode: 'Uploaded pictures must be screened. Which service looks at images and flags unsafe ones?',
  rs: ['Amazon Rekognition'],
  why: 'Rekognition content moderation flags unsafe or inappropriate imagery in uploaded pictures.',
  no: [
    n('Amazon Comprehend', 'Comprehend works on text, and the uploads here are images.', 'users posted comments and the site needed their sentiment'),
    n('Amazon Translate', 'Translate changes the language of text and does not look at images.', 'posts had to be shown in several languages'),
    n('Amazon Polly', 'Polly speaks text aloud and does not moderate pictures.', 'the app needed a voice to read posts aloud'),
  ],
  rule: 'Rekognition looks at pictures and video: faces, objects, unsafe content.',
};

R.b11 = {
  decide: ['millions of free-form emails', '30 languages', 'summarise them'],
  decode: 'Messy text in many languages and an open-ended job of finding themes and summarising. Which kind of model handles that?',
  rs: ['A foundation model'],
  why: 'Open-ended understanding and summarising of messy multilingual text is where foundation models beat traditional ML.',
  no: [
    n('Linear regression', 'Linear regression predicts a number from fields and cannot read or summarise free text.', 'the goal was to predict a number, such as the next month’s sales'),
    n('Hand-written rules', 'Writing rules for 30 languages would not scale, and rules would miss new phrasing.', 'one language and a short list of exact keywords decided every case'),
    n('Time-series forecasting', 'Forecasting predicts future values from ordered data, and email text is not a time series.', 'the task was to forecast weekly complaint volumes'),
  ],
  rule: 'Neat table + must explain + huge volume → traditional ML. Messy language, many tasks → FM.',
};

R.b12 = {
  decide: ['MLOps practices', 'Select TWO'],
  decode: 'MLOps is about making model work repeatable and watched. Find the two practices that automate and monitor.',
  rs: ['Automate training and deployment', 'Monitor, then retrain on drift'],
  why: [
    'MLOps relies on repeatable automated pipelines for training and deployment, so a model ships the same way every time.',
    'Production models are monitored, and when they drift they are retrained.',
  ],
  no: [
    n('Retrain by hand', 'Retraining by hand when customers complain is reactive and not repeatable.', 'a one-off experiment was being explored before any pipeline existed'),
    n('Versions in a spreadsheet', 'A spreadsheet is not a model registry, so versions can drift out of sync with what is deployed.', 'the team had a single model and only needed rough notes'),
    n('Top training accuracy', 'Training-set accuracy hides overfitting, so the best score there can fail on new data.', 'the choice was made on a held-out test set instead'),
  ],
  rule: 'MLOps = the model ships the same way every time, and someone notices when it goes stale.',
};

R.b13 = {
  decide: ['legitimate emails land in the spam folder', 'maximised'],
  decode: 'The costly mistake is flagging a good email as spam. Which metric measures how often a spam verdict is right?',
  rs: ['Precision'],
  why: 'Precision asks how often a “spam” verdict is right, so maximising it reduces good emails wrongly flagged as spam.',
  no: [
    n('Recall', 'Recall maximises how much spam is caught, at the cost of more false alarms on good mail.', 'missing any spam was the worst outcome, such as in screening for a disease'),
    n('RMSE', 'RMSE measures error on a predicted number, so it is a regression metric.', 'the model predicted a number, such as a price'),
    n('R²', 'R² describes how well a regression explains a number, and spam is a category.', 'the model predicted a continuous value such as a temperature'),
  ],
  rule: 'Precision = “when I shout fire, is there fire?” Recall = “did I catch every fire?”',
  scene: { type: 'contrast', fig: {
    a: { t: 'Recall', rows: ['Real cases it catches', 'A miss costs the most', 'Cancer screening'] },
    b: { t: 'Precision', rows: ['Alarms that are real', 'A false alarm costs most', 'Spam folder'] },
    labels: ['it measures', 'use it when', 'example'], win: 'b', decide: 'Avoid false alarms on good email' } },
};

module.exports = R;
