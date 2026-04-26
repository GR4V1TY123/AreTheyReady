from fastapi import FastAPI, UploadFile, File
import pdfplumber
import re
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
import json
from typing import List

model = SentenceTransformer('all-MiniLM-L6-v2')
app = FastAPI()

index = faiss.read_index("faiss_index.bin")

with open("knowledge_base.json") as f:
    concepts = json.load(f)

# get text from pdf
def extract_text_from_pdf(file):
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            text += page.extract_text() + "\n"
    return text

# format text
def clean_text(text):
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

# extract name
def extract_name(text):
    lines = text.split('\n')
    
    for line in lines[:10]:
        line = line.strip()
        if not line:  # skip empty lines
            continue
        # Skip email or phone
        if re.search(r'[\w\.-]+@[\w\.-]+', line) or re.search(r'\d{10,}', line):
            continue
        # 2-3 capitalized words, chances for name
        words = line.split()
        capitalized_words = [w for w in words if w[0].isupper()]
        if len(capitalized_words) >= 2:
            return ' '.join(capitalized_words)
    return "Unknown"


# extract skills
def extract_skills(text: str):
    SKILL_LIST = [
        "python", "javascript", "react", "node", "mongodb", "html", "css", "tailwind", "c++", "c", "typescript", "github", "git",
        "docker", "aws", "sql", "express", "java"
    ]
    text = text.lower()
    skills = []
    for skill in SKILL_LIST:
        if skill in text:
            skills.append(skill)
    return list(set(skills))

# extract experince
def extract_exp(text: str):
    lines = text.lower().split("\n")
    exp_text = ""
    capture = False
    for line in lines:
        if "experience" in line:
            capture = True
            continue
        if capture and (line.lower() in ["education", "skills", "projects"]):
            break
        if capture:
            exp_text += line + "\n"    
    if not exp_text:
        return []
    
    date_regex = r'(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s?\d{4})\s?[-–to]+\s?(?:present|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s?\d{4})'
    lines = exp_text.split('\n')
    jobs = []
    current_job = []
    for line in lines:
        if re.search(date_regex, line.lower()):
            if current_job:
                jobs.append("\n".join(current_job))
            current_job = [line]
        else:
            if line.strip():
                current_job.append(line)
    if current_job:
        jobs.append("\n".join(current_job))
        
    parsed_jobs = []
    for job_text in jobs:
        lines = job_text.split('\n')
        duration = ""
        for line in lines:
            if re.search(date_regex, line.lower()):
                duration = line
                break
        
        # Assume first line has role + company
        title_company = lines[0] if lines else ""
        if '|' in title_company:
            role, company = map(str.strip, title_company.split('|', 1))
        elif '-' in title_company:
            role, company = map(str.strip, title_company.split('-', 1))
        else:
            role = title_company
            company = ""
        
        # Remaining lines → responsibilities / claims
        claims = lines[1:] if len(lines) > 1 else []
        parsed_jobs.append({
            "role": role,
            "company": company,
            "duration": duration,
            "claims": claims
        })
    
    return parsed_jobs





# APIS

@app.get('/')
def health():
    return {"status": "RESUME PARSER ONLINE"}

# read pdf
@app.post("/parse-resume")
async def parse_resume(file: UploadFile = File(...)):
    content = await file.read()

    if file.filename.endswith(".pdf"):
        with open("temp.pdf", "wb") as f:
            f.write(content)
        raw_text = extract_text_from_pdf("temp.pdf")
    else:
        return {"error": "Unsupported format"}

    clean = clean_text(raw_text)
    name = extract_name(raw_text)
    skills = extract_skills(raw_text)
    experience = extract_exp(raw_text)
    
    return {"application": {
        "name": name,
        "skills": skills,
        "experience": experience
    }}
    


class EmbedRequest(BaseModel):
    sentences: List[str]
# generate embeddings and search in faiss index
@app.post("/embed-search")
async def embed_resume(data: EmbedRequest):    
    sentences = data.sentences
    embeddings = model.encode(sentences)
    embeddings = np.array(embeddings).astype("float32")

    faiss.normalize_L2(embeddings)

    k = 5

    scores, indices = index.search(embeddings, k)
    results = []
    threshold = 0.30
    for i in range(len(sentences)):
        sentence_results = []

        for j, idx in enumerate(indices[i]):
            score = float(scores[i][j])
            if score >= threshold and idx < len(concepts):
                sentence_results.append({
                    "concept": concepts[idx],
                    "score": float(scores[i][j])
                })

        results.append({
            "sentence": sentences[i],
            "matches": sentence_results
        })

    return {"results": results}