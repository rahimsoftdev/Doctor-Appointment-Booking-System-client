## ১. যে প্যাকেজগুলো ইনস্টল করতে হবে

```bash
npm install react-hook-form zod @hookform/resolvers
```

- **`react-hook-form`** — পুরো ফর্ম পরিচালনা ও ইনপুট/এরর হ্যান্ডলিংয়ের জন্য।
- **`zod`** — ফর্মের ভ্যালিডেশন নিয়ম (Schema) লেখার জন্য।
- **`@hookform/resolvers`** — `React Hook Form` ও `Zod`-কে একসাথে কানেক্ট করার ব্রিজ/কানেক্টর (`zodResolver`) হিসেবে।

---

# ডিমো ফর্মের CSS ক্লাস গাইড (`globals.css`)

নিচের প্রতিটি ক্লাস [globals.css](../src/app/globals.css)-এ তৈরি করা আছে। কোন ক্লাস কোন ট্যাগে বসাবেন তা নিচে দেওয়া হলো:

### ১. `demo-form-wrapper`
- **কোন ট্যাগে বসাবেন:** বাইরের প্রধান `<div>` ট্যাগে
- **কী কাজ করবে:** পুরো ফর্মটিকে স্ক্রিনের ঠিক মাঝখানে (vertically ও horizontally center) নিয়ে আসবে।

### ২. `demo-form`
- **কোন ট্যাগে বসাবেন:** `<form>` ট্যাগে
- **কী কাজ করবে:** ফর্মের চারপাশে সুন্দর কার্ড বক্স, বর্ডার, প্যাডিং এবং ইনপুটগুলোর মাঝে ফাঁকা জায়গা দেবে।

### ৩. `demo-label`
- **কোন ট্যাগে বসাবেন:** প্রতিটি `<label>` ট্যাগে
- **কী কাজ করবে:** লেবেলের লেখাটি গাঢ় (bold) ও পরিষ্কার করে ইনপুটের একটু উপরে বসাবে।

### ৪. `demo-input`
- **কোন ট্যাগে বসাবেন:** প্রতিটি `<input>` ট্যাগে
- **কী কাজ করবে:** সুন্দর বর্ডার, রাউন্ডেড কোণা ও ক্লিক (focus) করলে নীল গ্লো ইফেক্ট দেবে।

### ৫. `demo-error`
- **কোন ট্যাগে বসাবেন:** এরর দেখানোর `<p>` ট্যাগে
- **কী কাজ করবে:** এরর লেখাটি ছোট ও লাল রঙে ইনপুটের নিচে দেখাবে।

### ৬. `demo-button`
- **কোন ট্যাগে বসাবেন:** `<button type="submit">` ট্যাগে
- **কী কাজ করবে:** পুরো প্রস্থ জুড়ে নীল রঙের সুন্দর বাটন তৈরি করবে (হোভার ও ডিজেবল স্টাইলসহ)।

---

## ব্যবহার করার ছোট উদাহরণ (কপি করে দেখতে পারেন)

```jsx
<div className="demo-form-wrapper">
  <form onSubmit={handleSubmit(onSubmit)} noValidate className="demo-form">
    <div>
      <label className="demo-label">Full Name:</label>
      <input
        type="text"
        placeholder="input your name"
        className="demo-input"
        {...register("name")}
      />
      {errors.name && (
        <p className="demo-error">{errors.name.message}</p>
      )}
    </div>

    <button type="submit" className="demo-button">
      Submit
    </button>
  </form>
</div>
```
