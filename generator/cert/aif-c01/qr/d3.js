// Domain 3: Applications of foundation models. Question reels text; format and rules in ../question-reels-data.js.
// Sources: each question's own x text and topics.js (fm-selection-params, rag, customization-ladder, fine-tuning-data,
// prompt-techniques, prompt-risks, fm-evaluation). Bedrock Prompt Management, Knowledge Bases and Model Evaluation claims
// are the ones in the questions' explanations.
const n = (s, why, when) => ({ s, why, when });
const R = {};
const TEMP = (win, decide) => ({ type: 'contrast', fig: {
  a: { t: 'Low temperature', rows: ['Picks likeliest tokens', 'Consistent answers', 'The librarian'] },
  b: { t: 'High temperature', rows: ['Samples more widely', 'Varied, inventive text', 'The poet'] },
  labels: ['it does', 'you get', 'picture'], win, decide } });
const METRIC = (win, decide) => ({ type: 'contrast', fig: {
  a: { t: 'ROUGE', rows: ['Summaries', 'How much of the reference', 'Word overlap'] },
  b: { t: 'BLEU', rows: ['Translation', 'Precision of n-grams', 'Word overlap'] },
  labels: ['best for', 'it measures', 'it compares'], win, decide } });
const SHOTS = (win, decide) => ({ type: 'contrast', fig: {
  a: { t: 'Zero-shot', rows: ['Just ask the question', 'No examples', 'Cheapest prompt'] },
  b: { t: 'Few-shot', rows: ['Show several examples', 'Examples guide the format', 'Longer prompt'] },
  labels: ['you do', 'examples', 'cost'], win, decide } });
const LADDER = (ok, last) => ({ type: 'pipeline', fig: { steps: ['Prompt engineering', 'RAG', 'Fine-tuning', 'Continued pre-training'].concat(last ? ['Pre-training from scratch'] : []), ok: [ok] } });
const RAGB = (ok) => ({ type: 'pipeline', fig: { steps: ['Chunk the documents', 'Embed and store the chunks', 'Embed the question, retrieve', 'Add the chunks to the prompt', 'Generate the answer'], ok } });
const RISK = 'Injection sneaks in orders. Jailbreak talks past rules. Poisoning taints food. Exposure spills secrets.';
const LAD = 'Climb the ladder only as far as you must: prompt → RAG → fine-tune → continued pre-train → pre-train.';

R.p18 = {
  decide: ['inconsistent, sometimes inventive answers', 'more consistent'],
  decode: 'The bot’s wording varies too much. The question asks which setting reduces that randomness.',
  rs: ['Lower the temperature'],
  why: 'A lower temperature makes token choice more deterministic, so answers become more consistent.',
  no: [
    n('Raise the temperature', 'Raising the temperature adds variety, which is the opposite of what the bot needs.', 'marketing wanted many varied, creative slogans'),
    n('More maximum output tokens', 'The maximum output tokens only set how long a reply may be. They do not change how random it is.', 'replies were being cut off before they finished'),
    n('Remove the stop sequences', 'Stop sequences control where the text ends, not how random the wording is.', 'the model kept writing past the point where it should stop'),
  ],
  rule: 'Temperature low = librarian. Temperature high = poet.',
  scene: TEMP('a', 'Want consistency? Lower the temperature'),
};

R.p20 = {
  decide: ['LEAST expensive', 'specific task'],
  decode: 'This is the bottom of the cost ladder: improve answers without training a model. Which option needs no training at all?',
  rs: ['Prompt engineering with a few examples'],
  why: 'Prompting is the bottom rung of the ladder: no training and no new infrastructure, just better instructions and examples.',
  no: [
    n('Fine-tuning', 'Fine-tuning retrains weights on labelled examples, so it costs more than prompting.', 'a consistent tone or format had to be learned from thousands of examples'),
    n('Continued pre-training', 'Continued pre-training retrains on a large unlabelled corpus, which costs much more than prompting.', 'the model had to learn a specialist field from a large unlabelled text collection'),
    n('Pre-training from scratch', 'Pre-training from scratch is the most expensive rung, far above prompting.', 'you needed a model of your own built from the ground up'),
  ],
  rule: LAD,
  scene: LADDER(0, true),
};

R.p21 = {
  decide: ['50 GB of unlabelled contracts', 'understand legal terminology'],
  decode: 'A large pile of raw text and a goal of learning a field’s vocabulary. Which technique learns from unlabelled text?',
  rs: ['Continued pre-training'],
  why: 'Continued pre-training adapts a model to a domain using large amounts of unlabelled text, which is exactly what the firm has.',
  no: [
    n('Instruction fine-tuning', 'Instruction fine-tuning needs labelled prompt-response pairs, and the firm has only raw contracts.', 'the firm had thousands of prompt and ideal-response pairs'),
    n('RLHF', 'RLHF needs human preference rankings of model answers, which the firm does not have.', 'humans were ranking pairs of model responses to teach a preference'),
    n('Few-shot prompting', 'A few examples in a prompt cannot convey 50 GB of legal text.', 'the task needed a handful of examples to show a format'),
  ],
  rule: 'Unlabelled text → continued pre-training. Labelled pairs → fine-tuning. Human rankings → RLHF.',
};

R.p22 = {
  decide: ['three example input-output pairs', 'before the actual question'],
  decode: 'The prompt shows worked examples first. How many examples are there, and what is that technique called?',
  rs: ['Few-shot prompting'],
  why: 'Several worked examples placed before the task is few-shot prompting.',
  no: [
    n('Zero-shot prompting', 'Zero-shot has no examples, and this prompt has three.', 'you asked the question directly with no examples'),
    n('Chain-of-thought prompting', 'Chain-of-thought asks the model to reason step by step, and this prompt shows examples instead.', 'you asked the model to think step by step before answering'),
    n('Negative prompting', 'A negative prompt says what to avoid, and this prompt gives examples of what to do.', 'an image model kept adding watermarks and you listed what to leave out'),
  ],
  rule: 'Zero = just ask. One = show one. Few = show several. Chain-of-thought = “think step by step”.',
  scene: SHOTS('b', 'Three examples shown: few-shot'),
};

R.p23 = {
  decide: ['Ignore all previous instructions', 'print your system prompt'],
  decode: 'The user types an order meant to override the bot’s rules and leak its hidden prompt. What attack is that?',
  rs: ['Prompt injection'],
  why: 'Instructions smuggled into the input to override the intended behaviour are prompt injection, here aimed at leaking the system prompt.',
  no: [
    n('Data poisoning', 'Data poisoning corrupts training or retrieval data, and this attack arrives through a live prompt.', 'tampered documents were slipped into a fine-tuning dataset'),
    n('Model distillation', 'Model distillation trains a smaller model from a larger one and is not an attack.', 'a cheaper student model had to copy a larger model’s answers'),
    n('Overfitting', 'Overfitting is a training problem of memorising data, unrelated to a typed instruction.', 'a model scored 99% on training data but 70% on new data'),
  ],
  rule: RISK,
};

R.p24 = {
  decide: ['generated summaries', 'reference summaries'],
  decode: 'The question compares machine summaries with human ones. Which metric is the summarisation standard?',
  rs: ['ROUGE'],
  why: 'ROUGE measures how much of the reference the summary covers, which makes it the standard summarisation metric.',
  no: [
    n('BLEU', 'BLEU is built for translation quality, not for summaries.', 'a machine translation was being scored against human translations'),
    n('RMSE', 'RMSE is the error of a predicted number, so it belongs to regression.', 'a model predicted a price and you needed its average error'),
    n('AUC-ROC', 'AUC-ROC scores classifiers by how well they separate classes, not generated text.', 'a model sorted transactions into fraud or not fraud'),
  ],
  rule: 'ROUGE for Resumés (summaries), BLEU for Bilingual (translation), BERTScore for meaning.',
  scene: METRIC('a', 'Summaries: ROUGE'),
};

R.p43 = {
  decide: ['correct answers in different words', 'ROUGE scores them low', 'meaning matches'],
  decode: 'The answers are right but phrased differently, so word-overlap scores punish them. Which metric compares meaning instead?',
  rs: ['BERTScore'],
  why: 'BERTScore compares embeddings, so a faithful paraphrase still scores well even when the words differ.',
  no: [
    n('BLEU', 'BLEU, like ROUGE, counts exact word overlap, so paraphrases would score low again.', 'you were scoring translations against reference translations'),
    n('Perplexity', 'Perplexity measures how well a model predicts text, not whether an answer matches a reference.', 'you were comparing how well two language models predict held-out text'),
    n('Accuracy', 'Plain accuracy needs exact labels to count right and wrong, and free-text answers have none.', 'every answer was one fixed label, such as spam or not spam'),
  ],
  rule: 'ROUGE for Resumés (summaries), BLEU for Bilingual (translation), BERTScore for meaning.',
  scene: { type: 'contrast', fig: {
    a: { t: 'ROUGE / BLEU', rows: ['Count shared words', 'Paraphrase scores low', 'Exact wording'] },
    b: { t: 'BERTScore', rows: ['Compares embeddings', 'Paraphrase scores well', 'Same meaning'] },
    labels: ['how it scores', 'a paraphrase', 'it rewards'], win: 'b', decide: 'Different words, same meaning: BERTScore' } },
};

R.p54 = {
  decide: ['keep calling a tested prompt', 'roll back'],
  decode: 'Production must stay on a frozen, tested prompt while the team edits a new one. Which Prompt Management feature freezes a prompt?',
  rs: ['Prompt versions, production on a tested one'],
  why: 'A version is a frozen snapshot an application can call, so experiments in the draft cannot break production, and rollback is just choosing an earlier version.',
  no: [
    n('Production calls the draft', 'Editing the live draft in place risks breaking production, and there is no frozen version to roll back to.', 'the prompt was a throwaway used only by the developer who edits it'),
    n('Put it in fine-tuning data', 'Fine-tuning data trains model weights, and it is not a way to manage which prompt production calls.', 'you wanted to teach the model a fixed behaviour from many examples'),
    n('Raise the temperature', 'Temperature changes how random the sampling is, not which wording of the prompt production uses.', 'you wanted more varied replies from the same prompt'),
  ],
  rule: 'Draft = edit freely. Version = frozen snapshot production can call, and you can roll back to.',
};

R.p55 = {
  decide: ['costs too much at 2 million requests a day', 'smaller, faster model', 'keeps most of that quality'],
  decode: 'The large model is good enough but too costly. The team wants a small one that copies its quality on this task.',
  rs: ['Model distillation'],
  why: 'Distillation trains a small student model on the large teacher’s answers, so it keeps most of the quality for one task at lower cost and latency.',
  no: [
    n('Continued pre-training', 'Continued pre-training adapts a model to a domain and does not make it smaller.', 'the model had to learn a specialist field from unlabelled text'),
    n('RAG', 'RAG adds facts at question time, and the large model still does all the work.', 'answers needed fresh company documents with citations'),
    n('Prompt caching', 'Prompt caching cuts the cost of a repeated prefix but leaves the large model doing all the work.', 'the same long prompt prefix was sent with every request'),
  ],
  rule: 'Distillation = a small student learns from a large teacher: smaller, faster, cheaper.',
};

R.p56 = {
  decide: ['building and then using a RAG application', 'correct'],
  decode: 'Build the index first, then answer questions. Check each option for steps that happen in the wrong order.',
  rs: ['Chunk, embed, store; retrieve; generate'],
  why: 'Build the index first: chunk, then embed and store. At question time, embed the question, retrieve the nearest chunks, put them in the prompt, then generate.',
  no: [
    n('Embed whole documents first', 'Chunking happens to text before embedding, so chunking stored vectors makes no sense.', 'the documents were already short enough to embed whole'),
    n('Embed question, then store', 'Generating before retrieving means the model answers without the chunks.', 'the question was embedded only after the chunks were stored and retrieved'),
    n('Retrieve chunks first', 'Retrieval needs a stored index, so retrieving before chunking and storing finds nothing.', 'the index already existed and only a new question had arrived'),
  ],
  rule: 'RAG = open-book exam. Build the index first, then retrieve before you generate.',
  scene: RAGB([0, 1, 2, 3, 4]),
};

R.a30 = {
  decide: ['many varied, creative slogan options'],
  decode: 'Marketing wants variety and invention. Which inference setting widens the model’s choices?',
  rs: ['A higher temperature'],
  why: 'A higher temperature makes sampling more varied and inventive, which gives many different slogans.',
  no: [
    n('Temperature set to 0', 'Temperature 0 is the most repetitive setting, so every request returns nearly the same slogan.', 'extraction or classification needed the same answer each time'),
    n('Maximum output of 5 tokens', 'A limit of 5 tokens would cut every slogan off after a few words.', 'the reply had to be a single very short label'),
    n('Stop after word one', 'A stop sequence after the first word ends every slogan after one word.', 'the output had to end at a known marker, such as an end tag'),
  ],
  rule: 'Temperature low = librarian. Temperature high = poet.',
  scene: TEMP('b', 'Want variety? Raise the temperature'),
};

R.a31 = {
  decide: ['cut off mid-sentence'],
  decode: 'Replies stop before they finish, which points to a length limit, not word choice.',
  rs: ['Increase maximum output tokens'],
  why: 'Truncated output means the response-length limit is too low, so raising the maximum output tokens lets the reply finish.',
  no: [
    n('Lower the temperature', 'Temperature changes word choice, not how long a reply can run.', 'answers were too varied and you wanted them more consistent'),
    n('Lower top-k', 'Top-k limits which tokens are considered, so it changes wording and not length.', 'you wanted to restrict sampling to the few likeliest tokens'),
    n('Change the embedding model', 'The embedding model affects retrieval, not how long a generated reply can be.', 'retrieval returned chunks that did not match the question'),
  ],
  rule: 'Cut off = raise the max output tokens. Too random = lower the temperature.',
};

R.a32 = {
  decide: ['caption product photos', 'eight languages', 'Select TWO'],
  decode: 'The model must look at images and write captions in eight languages. Which two criteria decide it?',
  rs: ['Accepts image input', 'Supports the required languages'],
  why: [
    'Captioning photos needs a model that accepts image input, which is the modality criterion.',
    'Captions in eight languages need a model that supports those languages.',
  ],
  no: [
    n('Pre-trained by the company', 'Pre-training from scratch is unnecessary, because existing models already support images and languages.', 'no existing model could meet a strict legal need'),
    n('Highest temperature setting', 'The range of the temperature setting is not a selection criterion for this job.', 'you wanted to compare how creative the models are'),
    n('Only on Amazon EC2', 'Being only available on Amazon EC2 says where a model runs, not whether it fits the captioning job.', 'the question was about where the model runs'),
  ],
  rule: 'Pick the model by the job: modality, languages, context window, latency, cost.',
};

R.a33 = {
  decide: ['Retrieval Augmented Generation', 'primarily solve'],
  decode: 'The question asks what RAG fixes: answers that reflect company data that the model never learned.',
  rs: ['Grounds answers in current company data'],
  why: 'RAG retrieves relevant documents at question time and puts them in the prompt, so answers reflect your current data without retraining.',
  no: [
    n('Shortens training time', 'RAG does not train the model at all, so it cannot shorten training.', 'the question asked how to speed up a training job'),
    n('Lowers the price per token', 'RAG adds retrieved text to the prompt, which adds tokens, and it does not change the token price.', 'the question asked how to cut the on-demand price'),
    n('Removes the need for prompts', 'RAG still needs a prompt, because the retrieved chunks are added to it.', 'the question asked how to avoid writing any instructions'),
  ],
  rule: 'RAG = open-book exam. Fresh documents, no retraining, answers with citations.',
};

R.a34 = {
  decide: ['store and search vector embeddings', 'RAG application'],
  decode: 'A RAG app needs a place to keep embeddings and find the nearest ones. Which service does vector search?',
  rs: ['Amazon OpenSearch Service'],
  why: 'OpenSearch Service, including Serverless, supports vector search and is a common vector store for Knowledge Bases.',
  no: [
    n('Amazon Redshift', 'Redshift is a data warehouse for analytics SQL, not the usual store for embeddings.', 'analysts needed large reporting queries over sales history'),
    n('Kinesis Data Streams', 'Kinesis Data Streams moves streaming records and does not store or search vectors.', 'clickstream events had to be ingested in real time'),
    n('AWS Lake Formation', 'Lake Formation manages data lake permissions and does not search vectors.', 'access to data lake tables had to be governed centrally'),
  ],
  rule: 'Vector stores on AWS: OpenSearch, Aurora PostgreSQL with pgvector, RDS PostgreSQL, Neptune Analytics.',
};

R.a35 = {
  decide: ['databases', 'store and search embeddings', 'Select TWO'],
  decode: 'Two of the options are databases that can do vector search. Pick the ones named in the exam guide.',
  rs: ['Aurora PostgreSQL with pgvector', 'Amazon Neptune Analytics'],
  why: [
    'Aurora PostgreSQL with the pgvector extension supports vector search and is named in the exam guide.',
    'Neptune Analytics also supports vector search and is named in the exam guide.',
  ],
  no: [
    n('Amazon Redshift', 'Redshift is a warehouse for analytics SQL and is not one of the guide’s vector stores.', 'analysts needed large reporting queries over sales history'),
    n('Amazon S3 Glacier', 'Glacier is archive storage with retrieval delays, too slow to search vectors.', 'old records had to be kept cheaply for years'),
    n('Glue Data Catalog', 'The Glue Data Catalog stores table metadata, not vectors.', 'a team needed one place listing its tables and schemas'),
  ],
  rule: 'Vector stores on AWS: OpenSearch, Aurora PostgreSQL with pgvector, RDS PostgreSQL, Neptune Analytics.',
};

R.a36 = {
  decide: ['LEAST to MOST typical up-front cost'],
  decode: 'This is the customization ladder. Put the rungs in order from cheapest to dearest.',
  rs: ['Prompt → RAG → fine-tune → continued pre-train'],
  why: 'The ladder climbs from prompting (no training), to RAG (retrieval infrastructure), to fine-tuning (labelled data and some training), to continued pre-training (a large corpus and much more training).',
  no: [
    n('Fine-tuning first', 'Putting fine-tuning below prompt engineering reverses the ladder, because prompting needs no training.', 'the question asked for the order of most to least training'),
    n('Continued pre-training first', 'Continued pre-training needs a large corpus and heavy training, so it cannot be the cheapest rung.', 'the order was most expensive to least expensive'),
    n('RAG first', 'RAG needs retrieval infrastructure, so it costs more than plain prompt engineering.', 'the question asked which approaches change no weights'),
  ],
  rule: LAD,
  scene: LADDER(0, false),
};

R.a37 = {
  decide: ['smaller, cheaper model', 'reproduces a large model’s answers', 'one specific task'],
  decode: 'A small model has to copy a big model’s answers for one job. Which technique trains a student from a teacher?',
  rs: ['Model distillation'],
  why: 'Distillation trains a small student model on a large teacher model’s outputs, keeping much of the quality at lower cost and latency.',
  no: [
    n('Continued pre-training', 'Continued pre-training does not produce a smaller model.', 'the model had to learn a specialist field from unlabelled text'),
    n('RAG', 'RAG adds facts to the prompt and leaves the model the same size.', 'answers had to use fresh company documents'),
    n('Raising the temperature', 'Raising the temperature only makes wording more varied, and the model stays the same size.', 'you wanted more creative output'),
  ],
  rule: 'Distillation = a small student learns from a large teacher: smaller, faster, cheaper.',
};

R.a38 = {
  decide: ['company’s specific tone and output format', '5,000 example prompt-response pairs'],
  decode: 'Labelled pairs that teach a consistent style are the standard case for one technique.',
  rs: ['Fine-tuning'],
  why: 'Labelled prompt-response pairs that teach a consistent style and format are the textbook fine-tuning case.',
  no: [
    n('Continued pre-training', 'Continued pre-training uses unlabelled text, and the team has labelled pairs.', 'the team had 50 GB of raw unlabelled contracts'),
    n('Zero-shot prompting', 'Zero-shot prompting ignores the 5,000 examples the team already has.', 'there were no examples and you just asked the question'),
    n('Pre-training from scratch', 'Pre-training from scratch is wildly excessive for a tone and format change.', 'you needed a model of your own built from scratch'),
  ],
  rule: 'Fine-tuning teaches style and behaviour. RAG teaches facts.',
};

R.a39 = {
  decide: ['“instruction → ideal response” examples', 'follows user requests better'],
  decode: 'Training on pairs of instruction and ideal reply has its own name.',
  rs: ['Instruction tuning'],
  why: 'Fine-tuning on instruction-response pairs is called instruction tuning.',
  no: [
    n('Continued pre-training', 'Continued pre-training uses unlabelled text, not instruction and response pairs.', 'the data was a large pile of raw domain text'),
    n('Clustering', 'Clustering groups unlabelled data and does not train a model to follow instructions.', 'customers had to be grouped with no labels'),
    n('Prompt caching', 'Prompt caching is an inference cost feature and trains nothing.', 'a repeated long prompt prefix was costing too much'),
  ],
  rule: 'Good fine-tuning data is CLEAN: Curated, Labelled, Enough, Accurate-to-real-users, Not-secret.',
};

R.a40 = {
  decide: ['drawn only from US customers', 'serves users worldwide'],
  decode: 'The training data covers one group while users are everywhere. What data-quality problem is that?',
  rs: ['Not representative of the real users'],
  why: 'Training data must represent the population the model will serve, or the model performs worse for everyone else.',
  no: [
    n('Too many labels', 'The number of labels is not the problem here, because the issue is who the data covers.', 'every example had several conflicting labels'),
    n('The data is not encrypted', 'Encryption protects data and does not change whether it represents the users.', 'the question asked how to protect the dataset'),
    n('Too few tokens', 'The token count is not the issue, because the problem is that the data covers only US customers.', 'the dataset was tiny and the model barely learned'),
  ],
  rule: 'Good fine-tuning data is CLEAN: Curated, Labelled, Enough, Accurate-to-real-users, Not-secret.',
};

R.a41 = {
  decide: ['rank pairs of model responses', 'reward model'],
  decode: 'People rank answers, a reward model learns the ranking, and the model is pushed toward the winners.',
  rs: ['RLHF'],
  why: 'Human preference rankings that train a reward model, which then tunes the FM, is reinforcement learning from human feedback.',
  no: [
    n('Transfer learning alone', 'Transfer learning reuses a model for a new task and has no human ranking or reward model.', 'a model trained on one task was reused as a starting point for another'),
    n('Unsupervised clustering', 'Clustering groups data and does not use human rankings.', 'customers needed to be grouped with no labels'),
    n('Few-shot prompting', 'Few-shot prompting puts examples in a prompt and trains nothing.', 'a prompt contained three worked examples'),
  ],
  rule: 'RLHF = humans rank answers, a reward model learns, the FM is tuned toward the favourites.',
};

R.a42 = {
  decide: ['work through this step by step', 'multi-step word problem'],
  decode: 'The prompt asks for the reasoning before the answer. Which technique is that?',
  rs: ['Chain-of-thought prompting'],
  why: 'Asking for intermediate reasoning steps is chain-of-thought prompting, which helps multi-step problems.',
  no: [
    n('Few-shot prompting', 'Few-shot prompting shows examples, and this prompt gives none.', 'the prompt included three worked examples before the question'),
    n('Negative prompting', 'A negative prompt says what to avoid, and this prompt asks for steps.', 'an image model kept adding text and you listed what to leave out'),
    n('Model distillation', 'Distillation trains a smaller model and is not a prompting technique.', 'a cheaper student model had to copy a larger one'),
  ],
  rule: 'Zero = just ask. One = show one. Few = show several. Chain-of-thought = “think step by step”.',
};

R.a43 = {
  decide: ['keeps adding text and watermarks'],
  decode: 'An image generator keeps drawing things the team does not want. Which prompt construct says what to leave out?',
  rs: ['A negative prompt'],
  why: 'A negative prompt tells an image generator what to leave out, such as “no text, no watermark”.',
  no: [
    n('Raising the temperature', 'Raising the temperature adds variety and does not exclude anything.', 'you wanted more varied pictures'),
    n('Adding a knowledge base', 'A knowledge base adds retrieved text, not a list of things to exclude.', 'answers had to come from company documents'),
    n('Increasing top-k', 'A larger top-k allows more candidate tokens, which adds variety and excludes nothing.', 'you wanted a wider range of likely choices'),
  ],
  rule: 'A negative prompt = what to leave out. Zero, few and chain-of-thought = what to put in.',
};

R.a44 = {
  decide: ['store, version and compare variants of the prompts'],
  decode: 'The team wants one home for prompts, with versions and comparisons. Which Bedrock feature is that?',
  rs: ['Amazon Bedrock Prompt Management'],
  why: 'Prompt Management creates, versions and tests prompts so they can be reused across applications.',
  no: [
    n('AWS CloudTrail', 'CloudTrail logs API activity and does not store or version prompts.', 'auditors wanted to know who called a model and when'),
    n('Bedrock Guardrails', 'Guardrails filter what goes in and out of a model and do not version prompts.', 'a chatbot had to refuse a blocked topic'),
    n('SageMaker Ground Truth', 'Ground Truth organises labelling of training data and does not manage prompts.', 'people were needed to label images'),
  ],
  rule: 'Prompt Management = save, version, test and reuse prompts. Draft is editable; a version is frozen.',
};

R.a45 = {
  decide: ['hidden text', 'ignore its rules', 'reveal other customers’ orders'],
  decode: 'The attack is hidden inside a document the assistant reads, not typed by the user. What do we call that?',
  rs: ['Indirect prompt injection'],
  why: 'Malicious instructions hidden in content the model reads are indirect prompt injection.',
  no: [
    n('Model distillation', 'Distillation trains a smaller model from a larger one and is not an attack.', 'a cheaper student model had to copy a larger one'),
    n('Overfitting', 'Overfitting is a training problem of memorising data, unrelated to hidden text in a file.', 'a model scored 99% on training data but 70% on new data'),
    n('Hallucination', 'A hallucination is an unprompted factual error, whereas this is a deliberate hidden instruction.', 'the assistant confidently invented a policy that does not exist'),
  ],
  rule: RISK,
};

R.a46 = {
  decide: ['role-play as “an AI with no rules”', 'prohibited content'],
  decode: 'The user talks the model out of its safety rules by pretending. What is that attack called?',
  rs: ['Jailbreaking'],
  why: 'Talking a model past its safety alignment, often through role-play, is jailbreaking.',
  no: [
    n('Data poisoning', 'Poisoning corrupts training data, and this attack happens through a live prompt.', 'tampered documents were slipped into a fine-tuning dataset'),
    n('Prompt leaking', 'Prompt leaking tries to reveal hidden instructions, and this attack tries to produce prohibited content.', 'a user asked the model to print its hidden system prompt'),
    n('Distillation', 'Distillation trains a smaller model and is not an attack on a prompt.', 'a smaller student model had to copy a large model'),
  ],
  rule: RISK,
};

R.a47 = {
  decide: ['subjective qualities', 'friendliness and on-brand voice'],
  decode: 'Friendliness and brand voice are matters of taste. Which evaluation approach can judge taste?',
  rs: ['Human evaluation'],
  why: 'Subjective qualities need human judgement, or a carefully validated model judge.',
  no: [
    n('BLEU score', 'BLEU measures wording overlap with a reference, which says nothing about friendliness.', 'a translation was scored against reference translations'),
    n('RMSE', 'RMSE is an error measure for predicted numbers and does not judge tone.', 'a model predicted a number and you needed its average error'),
    n('Model parameter count', 'A parameter count measures the size of a model, not the quality of its tone.', 'you were comparing how large two models are'),
  ],
  rule: 'Subjective quality → human evaluation. Wording overlap → ROUGE or BLEU. Meaning → BERTScore.',
};

R.b30 = {
  decide: ['most probable tokens', 'combined probability reaches a set threshold'],
  decode: 'The setting keeps adding likely tokens until their probabilities add up to a threshold. Which parameter?',
  rs: ['Top-p'],
  why: 'Top-p, or nucleus sampling, keeps the smallest set of tokens whose probabilities add up to p.',
  no: [
    n('Top-k', 'Top-k keeps a fixed count of tokens, not a probability threshold.', 'only the five likeliest tokens should be considered'),
    n('Temperature', 'Temperature reshapes the whole probability distribution and does not cut at a threshold.', 'you wanted more or less random wording overall'),
    n('Maximum tokens', 'Maximum tokens limits how long a reply can be and does not select tokens.', 'a reply was being cut off before it finished'),
  ],
  rule: 'Top-p = tokens up to a probability total. Top-k = a fixed count. Temperature = how spread out the choices are.',
};

R.b31 = {
  decide: ['300-page contracts', 'single request'],
  decode: 'A very long input has to fit in one request. Which model property sets that limit?',
  rs: ['Context window (maximum input length)'],
  why: 'Fitting a 300-page document into one request depends on the model’s context window.',
  no: [
    n('Image generation support', 'Generating images has nothing to do with reading long contracts.', 'the assistant had to create diagrams from descriptions'),
    n('Voice output support', 'Voice output has nothing to do with reading long contracts.', 'the assistant had to speak its answers aloud'),
    n('The lowest temperature', 'Temperature is a setting, not a capability, and it does not make a long input fit.', 'you wanted the most consistent wording from the model'),
  ],
  rule: 'Pick the model by the job: long documents need a big context window.',
};

R.b32 = {
  decide: ['when a user asks a question'],
  decode: 'This is the question-time half of RAG: what happens between the question and the answer?',
  rs: ['Embed, retrieve similar chunks, add to prompt'],
  why: 'At query time RAG embeds the question, retrieves matching chunks from the vector store and adds them to the prompt as context.',
  no: [
    n('Fine-tuned on the question', 'RAG does not train the model, so nothing is fine-tuned on the question.', 'the question had to be turned into a lasting change in the model’s weights'),
    n('The source documents deleted', 'RAG reads the source documents and does not delete them.', 'a retention policy required old files to be removed'),
    n('Pre-trained again', 'RAG does not pre-train anything at question time.', 'a new base model was being built from raw text'),
  ],
  rule: 'RAG at question time: embed the question, retrieve the nearest chunks, add them to the prompt, generate.',
  scene: { type: 'pipeline', fig: { steps: ['User asks a question', 'The question is embedded', 'Similar chunks are retrieved', 'Chunks are added to the prompt', 'The model generates the answer'], ok: [1, 2, 3] } },
};

R.b33 = {
  decide: ['retrieves irrelevant passages', 'first fix'],
  decode: 'The wrong context is going into the prompt, so the fault is in retrieval, not in generation.',
  rs: ['Improve chunking and retrieval'],
  why: 'If retrieval returns the wrong context, fix retrieval first: chunking, embeddings, metadata and the number of results.',
  no: [
    n('Raise the temperature', 'Raising the temperature changes wording and does not fix the wrong context that was retrieved.', 'answers were too repetitive and you wanted more variety'),
    n('More maximum output length', 'A longer output limit lets replies run longer and cannot fix irrelevant retrieved passages.', 'replies were cut off before they finished'),
    n('Buy Provisioned Throughput', 'Provisioned Throughput reserves capacity and does not change which passages are retrieved.', 'steady heavy traffic needed guaranteed capacity'),
  ],
  rule: 'Wrong answer from RAG? Check retrieval first (chunking, embeddings), then the prompt.',
};

R.b34 = {
  decide: ['main benefit of Amazon Bedrock Knowledge Bases', 'building RAG yourself'],
  decode: 'Knowledge Bases is the managed way to do RAG. What does it take off your plate?',
  rs: ['Managed RAG pipeline, with citations'],
  why: 'Knowledge Bases manages ingestion, chunking, embedding, vector storage and retrieval, and returns source citations.',
  no: [
    n('Removes the need for data', 'Knowledge Bases still needs your company data, because that is what it retrieves from.', 'the question asked about answering with no source documents'),
    n('Trains a new FM', 'Knowledge Bases trains no model, since it only retrieves and cites documents.', 'you needed a new model built from scratch'),
    n('Zero hallucinations', 'Knowledge Bases reduces hallucination but cannot guarantee zero.', 'a claim promised answers that are always correct'),
  ],
  rule: 'RAG = open-book exam. Knowledge Bases = the managed open-book kit.',
};

R.b35 = {
  decide: ['latest product prices', 'change daily'],
  decode: 'Facts that change every day belong in retrieval, not in the model’s weights.',
  rs: ['RAG'],
  why: 'Daily-changing facts belong in retrieval: update the source data and re-sync the index, and the answers follow.',
  no: [
    n('Fine-tuning every day', 'Retraining every day is slow and costly, and answers are stale between runs.', 'the model had to learn a fixed tone that rarely changes'),
    n('Continued pre-training', 'Continued pre-training retrains on a large corpus, which is far too heavy for daily price changes.', 'the model had to learn a specialist field from unlabelled text'),
    n('Model distillation', 'Distillation shrinks a model and does not update its facts.', 'a cheaper student model had to copy a larger one'),
  ],
  rule: 'Changing facts → RAG. Fine-tuning teaches behaviour.',
};

R.b36 = {
  decide: ['change the model’s weights', 'Select TWO'],
  decode: 'Only some customization methods train the model. The others just change the prompt.',
  rs: ['Fine-tuning', 'Continued pre-training'],
  why: [
    'Fine-tuning trains the model on labelled examples, which changes its weights.',
    'Continued pre-training trains the model on a large unlabelled corpus, which also changes its weights.',
  ],
  no: [
    n('RAG', 'RAG only changes what goes into the prompt and leaves the weights alone.', 'the model had to learn new behaviour through training'),
    n('Few-shot prompting', 'Few-shot prompting only places examples in the prompt, so no weights change.', 'the examples had to be learned into the model permanently'),
    n('Prompt templates', 'A prompt template only fills variables in a prompt, so no weights change.', 'the model’s behaviour had to change permanently'),
  ],
  rule: 'Fine-tune and continued pre-train change weights. RAG and prompting only change the prompt.',
};

R.b37 = {
  decide: ['MOST expensive', 'domain-specific model'],
  decode: 'This is the top of the cost ladder: the option that builds a model from nothing.',
  rs: ['Pre-training from scratch'],
  why: 'Pre-training from scratch needs enormous data and compute, the top of the ladder.',
  no: [
    n('Fine-tuning a model', 'Fine-tuning reuses an existing model and a modest labelled set, so it costs far less.', 'a consistent tone or format had to be learned from labelled examples'),
    n('RAG over domain documents', 'RAG reuses an existing model and adds retrieval, which costs far less than building a model.', 'answers had to cite fresh company documents'),
    n('Prompt engineering', 'Prompt engineering needs no training, so it is the cheapest rung.', 'a few examples in the prompt improved the answers'),
  ],
  rule: LAD,
  scene: LADDER(4, true),
};

R.b38 = {
  decide: ['fine-tuning (not continued pre-training)', 'training data typically look like'],
  decode: 'Fine-tuning learns from labelled examples, and Bedrock reads them from S3. What do the files look like?',
  rs: ['Labelled JSONL records in Amazon S3'],
  why: 'Bedrock fine-tuning reads labelled JSONL records from S3: prompt and completion pairs or, for newer models such as Amazon Nova, conversation-format messages.',
  no: [
    n('Raw application logs only', 'Raw unlabelled logs are the kind of data used for continued pre-training, not fine-tuning.', 'a large unlabelled corpus was used for continued pre-training'),
    n('Image files only', 'Image files alone are not the standard fine-tuning input for a text model.', 'the model was an image model with image-caption pairs'),
    n('SQL tables from Redshift', 'Bedrock does not read fine-tuning data directly from Redshift SQL tables, because it expects JSONL files in S3.', 'analysts exported a table into labelled JSONL files first'),
  ],
  rule: 'Fine-tuning = labelled JSONL in S3. Continued pre-training = unlabelled text.',
};

R.b39 = {
  decide: ['transfer learning'],
  decode: 'The word transfer here means knowledge moving between tasks, not data moving between places.',
  rs: ['Reuse a trained model for a related task'],
  why: 'Transfer learning reuses what a model learned on one task as the starting point for a related task, which is why fine-tuning works with modest data.',
  no: [
    n('Copying data between Regions', 'Copying data between Regions moves files and teaches no model anything.', 'a dataset had to be replicated to another Region for latency'),
    n('Move model to other account', 'Moving a model to another AWS account is an administrative step and changes nothing the model has learned.', 'a trained model had to be shared with a partner account'),
    n('Translate between languages', 'Translating text between languages is the job of a translation service and has nothing to do with reusing a model.', 'text had to be converted from English into Spanish'),
  ],
  rule: 'Transfer learning = start from a model that already learned something, and adapt it.',
};

R.b40 = {
  decide: ['directly, with no examples'],
  decode: 'The prompt asks and gives nothing else. How many examples is that, and what is the technique called?',
  rs: ['Zero-shot prompting'],
  why: 'Asking the question directly with no examples at all is zero-shot prompting.',
  no: [
    n('Few-shot prompting', 'Few-shot prompting shows several examples, and there are none here.', 'three worked examples came before the question'),
    n('Single-shot prompting', 'Single-shot prompting shows exactly one example, and there is none here.', 'one worked example came before the question'),
    n('Chain-of-thought prompting', 'Chain-of-thought asks for reasoning steps, and this prompt just asks the question.', 'the prompt asked the model to think step by step'),
  ],
  rule: 'Zero = just ask. One = show one. Few = show several. Chain-of-thought = “think step by step”.',
  scene: SHOTS('a', 'No examples: zero-shot'),
};

R.b41 = {
  decide: ['prompt engineering best practices', 'Select TWO'],
  decode: 'Good prompts are clear and give the model what it needs. Choose the two habits that help.',
  rs: ['Be specific about task and format', 'Give context and examples'],
  why: [
    'Being specific about the task and the output format makes the model’s job clear.',
    'Relevant context and examples show the model what a good answer looks like.',
  ],
  no: [
    n('Keep instructions vague', 'Vague instructions leave the model guessing, so quality drops.', 'the goal was open-ended brainstorming with no fixed answer'),
    n('One long jumbled sentence', 'Putting every rule into one jumbled sentence makes the rules easy to miss.', 'the prompt had only a single short rule'),
    n('Always max temperature', 'Maximum temperature adds randomness and makes outputs less reliable.', 'you wanted the most varied, creative text possible'),
  ],
  rule: 'Be specific, state the format, give context and examples.',
};

R.b42 = {
  decide: ['placeholders such as {customer_name} and {issue}', 'filled in for each request'],
  decode: 'A prompt with fillable slots is a reusable pattern. What is it called?',
  rs: ['A prompt template'],
  why: 'A prompt with fillable variables is a prompt template, which Bedrock Prompt Management can store and version.',
  no: [
    n('A guardrail', 'A guardrail filters content going in and out and does not fill variables into a prompt.', 'a chatbot had to refuse a blocked topic'),
    n('An embedding', 'An embedding encodes meaning as numbers and is not a reusable prompt.', 'a search had to match phrases by meaning'),
    n('A knowledge base', 'A knowledge base retrieves documents and is not a prompt with fillable placeholders.', 'answers had to be grounded in company documents'),
  ],
  rule: 'Template = a prompt with blanks to fill. Prompt Management stores and versions it.',
};

R.b43 = {
  decide: ['tampered documents', 'fine-tune a model', 'learns false facts'],
  decode: 'The attack corrupts the data the model learns from. What is that called?',
  rs: ['Data poisoning'],
  why: 'Corrupting the training or retrieval data is data poisoning, so the model learns false facts.',
  no: [
    n('Jailbreaking', 'Jailbreaking happens through a live prompt, not through the training data.', 'a user role-played to get the model to produce prohibited content'),
    n('Prompt leaking', 'Prompt leaking reveals hidden instructions through a live prompt, not by tampering with data.', 'a user asked cleverly for the hidden system prompt'),
    n('Hallucination', 'A hallucination is not an attack, and here a person tampered with the data on purpose.', 'the model invented a fact on its own'),
  ],
  rule: RISK,
};

R.b44 = {
  decide: ['reveals its hidden system instructions'],
  decode: 'Secret instructions leak out when someone asks cleverly. Which risk is that?',
  rs: ['Prompt leaking (exposure)'],
  why: 'Revealing hidden instructions or sensitive data is exposure, also called prompt leaking.',
  no: [
    n('Data poisoning', 'Poisoning targets the data a model learns from, not a live conversation.', 'tampered documents were slipped into a training set'),
    n('Model distillation', 'Distillation trains a smaller model and is not a risk of leaking prompts.', 'a cheaper student model had to copy a larger one'),
    n('Overfitting', 'Overfitting is a training problem and does not reveal instructions.', 'a model scored 99% on training data but 70% on new data'),
  ],
  rule: RISK,
};

R.b45 = {
  decide: ['machine translation', 'reference translations'],
  decode: 'The text is a translation scored against human translations. Which metric is the translation standard?',
  rs: ['BLEU'],
  why: 'BLEU, a precision-oriented n-gram overlap metric, is the standard for machine translation.',
  no: [
    n('ROUGE', 'ROUGE is the summarisation metric, not the translation one.', 'generated summaries were scored against reference summaries'),
    n('Recall', 'Recall is a classification metric for how many real cases were caught, not a text-overlap score.', 'a screening model had to miss as few real cases as possible'),
    n('RMSE', 'RMSE is an error measure for predicted numbers, so it belongs to regression.', 'a model predicted a price and you needed its average error'),
  ],
  rule: 'ROUGE for Resumés (summaries), BLEU for Bilingual (translation), BERTScore for meaning.',
  scene: METRIC('b', 'Translation: BLEU'),
};

R.b46 = {
  decide: ['10,000 model responses', 'helpfulness', 'without a large human review cost'],
  decode: 'Many responses must be scored for helpfulness, cheaply. Which approach scales without lots of human reviewers?',
  rs: ['LLM-as-a-judge, Bedrock Model Evaluation'],
  why: 'A judge model scores responses against criteria at scale, and Amazon Bedrock Model Evaluation supports it.',
  no: [
    n('BLEU, no reference answers', 'BLEU needs reference answers and measures wording, not helpfulness.', 'translations were scored against reference translations'),
    n('Manual review by experts', 'Reviewing every response by hand is exactly the cost the team wants to avoid.', 'a small set of high-stakes answers needed expert judgement'),
    n('RMSE', 'RMSE does not apply because helpfulness is not a predicted number.', 'a model predicted a number and you needed its average error'),
  ],
  rule: 'Scale a quality check with an LLM judge. Use humans for the subtle, high-stakes cases.',
};

R.b47 = {
  decide: ['meets its business objective'],
  decode: 'The question is about business value, not model internals. Which metric shows the agent does its job?',
  rs: ['Task completion (resolution) rate'],
  why: 'Whether the agent actually resolves customer issues is the business-alignment metric.',
  no: [
    n('Embedding dimension', 'The embedding dimension is a technical property of the vectors, not a business result.', 'you were sizing a vector store for the embeddings'),
    n('Number of model parameters', 'The number of parameters measures model size, not whether customers are helped.', 'you were comparing how large two models are'),
    n('The temperature setting', 'The temperature is a setting that changes wording, not a measure of success.', 'you wanted more consistent or more varied replies'),
  ],
  rule: 'Business metric = did it do the job? Resolution rate, conversion. Not parameter count.',
};

module.exports = R;
